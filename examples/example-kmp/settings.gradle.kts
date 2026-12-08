pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories {
        if (providers.gradleProperty("SCREEB_USE_LOCAL_SDK").orElse(providers.environmentVariable("SCREEB_USE_LOCAL_SDK")).orNull == "true") {
            mavenLocal()
        }
        google()
        mavenCentral()
        maven("https://maven.pkg.jetbrains.space/public/p/compose/dev")
    }
}

if (providers.gradleProperty("SCREEB_USE_LOCAL_SDK").orElse(providers.environmentVariable("SCREEB_USE_LOCAL_SDK")).orNull == "true") {
    includeBuild(providers.environmentVariable("SCREEB_ANDROID_SDK_PATH").getOrElse("../../../screeb/sdk-android")) {
        dependencySubstitution {
            substitute(module("app.screeb.sdk:survey")).using(project(":sdk"))
        }
    }
}

includeBuild("../../packages/sdk-kmp") {
    dependencySubstitution {
        substitute(module("app.screeb.sdk.kmp:sdk-kmp")).using(project(":"))
        substitute(module("app.screeb.sdk.kmp:sdk-kmp-compose")).using(project(":sdk-kmp-compose"))
    }
}

rootProject.name = "example-kmp"
include(":composeApp", ":androidApp")
