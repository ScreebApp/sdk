import org.jetbrains.kotlin.gradle.dsl.JvmTarget
import org.jetbrains.kotlin.gradle.dsl.KotlinVersion

plugins {
    kotlin("multiplatform") version "2.4.21"
    id("com.android.kotlin.multiplatform.library") version "9.5.2"
    id("org.jetbrains.kotlin.plugin.compose") version "2.4.21" apply false
    id("io.github.gradle-nexus.publish-plugin") version "2.0.0"
}

group = project.property("GROUP") as String
version = project.property("VERSION_NAME") as String

val useLocalSdk = providers.gradleProperty("SCREEB_USE_LOCAL_SDK")
    .orElse(providers.environmentVariable("SCREEB_USE_LOCAL_SDK"))
    .map { it.equals("true", ignoreCase = true) }
    .orElse(false)
val defaultLocalIosSdkPath = projectDir.resolve("../../../screeb/sdk-ios").canonicalFile.absolutePath
val localIosSdkPath = providers.environmentVariable("SCREEB_IOS_SDK_PATH").orElse(defaultLocalIosSdkPath)
val localIosXcframework = layout.buildDirectory.dir("local-ios/Screeb.xcframework")
val packagedIosXcframework = projectDir.resolve("native/ios/Screeb.xcframework").absolutePath
val xcframeworkPath = if (useLocalSdk.get()) {
    localIosXcframework.get().asFile.absolutePath
} else {
    packagedIosXcframework
}
val screebAndroidSdkVersion = project.property("SCREEB_ANDROID_SDK_VERSION") as String

val buildLocalScreebIosXcframework = tasks.register<Exec>("buildLocalScreebIosXcframework") {
    onlyIf { useLocalSdk.get() }
    commandLine(
        "node",
        projectDir.resolve("../../scripts/build-local-ios-xcframework.mjs").canonicalFile.absolutePath,
        "--sdk-ios",
        localIosSdkPath.get(),
        "--output",
        localIosXcframework.get().asFile.absolutePath,
    )
}

kotlin {
    // Without it the published module requires the compiler's own stdlib, which hosts on Kotlin 2.1
    // cannot read despite the 2.1 metadata below.
    coreLibrariesVersion = "2.1.21"

    compilerOptions {
        freeCompilerArgs.add("-Xexpect-actual-classes")
        // Kotlin 2.1 metadata keeps the library readable by hosts on Kotlin 2.1+.
        languageVersion.set(KotlinVersion.KOTLIN_2_1)
        apiVersion.set(KotlinVersion.KOTLIN_2_1)
    }

    android {
        namespace = "app.screeb.sdk.kmp"
        compileSdk = 35
        minSdk = 21
        compilerOptions {
            jvmTarget.set(JvmTarget.JVM_11)
        }
        withHostTest {}
    }

    iosArm64 {
        compilations["main"].cinterops.create("Screeb") {
            defFile("iosInterop/Screeb.def")
            compilerOpts("-F", "$xcframeworkPath/ios-arm64")
        }
        binaries.all {
            linkerOpts("-framework", "Screeb", "-F", "$xcframeworkPath/ios-arm64")
        }
    }

    iosSimulatorArm64 {
        compilations["main"].cinterops.create("Screeb") {
            defFile("iosInterop/Screeb.def")
            compilerOpts("-F", "$xcframeworkPath/ios-arm64_x86_64-simulator")
        }
        binaries.all {
            linkerOpts("-framework", "Screeb", "-F", "$xcframeworkPath/ios-arm64_x86_64-simulator")
        }
    }

    iosX64 {
        compilations["main"].cinterops.create("Screeb") {
            defFile("iosInterop/Screeb.def")
            compilerOpts("-F", "$xcframeworkPath/ios-arm64_x86_64-simulator")
        }
        binaries.all {
            linkerOpts("-framework", "Screeb", "-F", "$xcframeworkPath/ios-arm64_x86_64-simulator")
        }
    }

    sourceSets {
        commonMain.dependencies {
            implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.10.2")
        }
        androidMain.dependencies {
            implementation("app.screeb.sdk:survey:$screebAndroidSdkVersion")
        }
        commonTest.dependencies {
            implementation(kotlin("test"))
            implementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.10.2")
        }
    }
}

tasks.matching { it.name in setOf("iosArm64Test", "iosSimulatorArm64Test", "iosX64Test") }.configureEach {
    // The native framework is linked for compilation, but Kotlin/Native test binaries do not embed it.
    // Common behavior is covered by Android unit tests; iOS release confidence comes from target compilation.
    enabled = false
}

tasks.configureEach {
    if (useLocalSdk.get() && (name.startsWith("cinteropScreeb") || name.startsWith("compileKotlinIos") || name.startsWith("link"))) {
        dependsOn(buildLocalScreebIosXcframework)
    }
}

// ---- Publishing ----

// Every module (sdk-kmp, sdk-kmp-compose) publishes with the same POM, javadoc jar and signing.
allprojects {
    apply(plugin = "maven-publish")
    apply(plugin = "signing")

    val javadocJar = tasks.register<Jar>("javadocJar") {
        archiveClassifier.set("javadoc")
    }

    extensions.configure<PublishingExtension> {
        publications.withType<MavenPublication> {
            artifact(javadocJar)
            pom {
                name.set(property("POM_NAME") as String)
                description.set(property("POM_DESCRIPTION") as String)
                url.set(property("POM_URL") as String)
                licenses {
                    license {
                        name.set(property("POM_LICENCE_NAME") as String)
                        url.set(property("POM_LICENCE_URL") as String)
                    }
                }
                developers {
                    developer {
                        id.set(property("POM_DEVELOPER_ID") as String)
                        name.set(property("POM_DEVELOPER_NAME") as String)
                        url.set(property("POM_DEVELOPER_URL") as String)
                    }
                }
                scm {
                    url.set(property("POM_SCM_URL") as String)
                    connection.set(property("POM_SCM_CONNECTION") as String)
                    developerConnection.set(property("POM_SCM_DEV_CONNECTION") as String)
                }
            }
        }
    }

    extensions.configure<SigningExtension> {
        val gpgKey = System.getenv("GPG_KEY")
        val gpgKeyId = System.getenv("GPG_KEY_ID")
        val gpgPassword = System.getenv("GPG_PASSWORD")
        if (gpgKey != null && gpgKeyId != null && gpgPassword != null) {
            useInMemoryPgpKeys(gpgKeyId, gpgKey, gpgPassword)
            sign(extensions.getByType<PublishingExtension>().publications)
        }
    }

    // The shared javadoc jar is signed once per publication into the same .asc:
    // every publish task must wait for all sign tasks or Gradle fails validation.
    tasks.withType<AbstractPublishToMaven>().configureEach {
        dependsOn(tasks.withType<Sign>())
    }
}

nexusPublishing {
    repositories {
        sonatype {
            // Central Publishing Portal (legacy s01.oss.sonatype.org is decommissioned)
            nexusUrl.set(uri("https://ossrh-staging-api.central.sonatype.com/service/local/"))
            snapshotRepositoryUrl.set(uri("https://central.sonatype.com/repository/maven-snapshots/"))
            username.set(System.getenv("OSSRH_USERNAME"))
            password.set(System.getenv("OSSRH_PASSWORD"))
        }
    }
}
