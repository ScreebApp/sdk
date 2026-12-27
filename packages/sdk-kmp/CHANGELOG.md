# Changelog

All notable changes to Screeb Kotlin Multiplatform SDK (`sdk-kmp`).

## Unreleased

### 🚀 New features

- New `pauseSdk()` and `resumeSdk()` to suspend Screeb on sensitive screens (for example payment) without ending surveys in progress: what is on screen is hidden and comes back at the same step after resume if its targeting still matches. Starting a survey or message fails while paused.

## v5.1.0 — 2026-12-08

### 🚀 New features

- Added `ScreebEmbedView`, a native slot (an Android `View` or an iOS `UIView`) where Screeb shows in-page surveys and embedded messages inside your layout. It sizes itself to the widget and collapses to zero height when nothing is displayed (#33).
- Added a `ScreebEmbed` composable in a new `sdk-kmp-compose` artifact for Compose Multiplatform apps. Apps without Compose don't need to pull in Compose dependencies.
- Added dark mode support: surveys and messages follow the app's appearance by default. Force a scheme with the new `colorScheme` init option (`"light"`, `"dark"` or `"auto"`), or change it at runtime with `Screeb.setColorScheme()`.

### ⚡ Improvements

- Updated the bundled native SDKs to Android 5.1.0 and iOS 5.1.0.

### 📱 Native SDK versions

- 🤖 Android SDK version 5.1.0: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 5.1.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v5.0.0 — 2026-11-25

### ⚡ Improvements

- Hosts on Kotlin 2.1 or 2.2 can now use the SDK without hitting an "incompatible metadata version" error. The published library no longer requires a newer Kotlin standard library than your project uses.
- Updated the bundled native SDKs to Android 5.0.0 and iOS 5.0.0.

### ⚠️ Breaking changes

- The minimum iOS version is now iOS 15 (previously iOS 14).
- Android builds now target compileSdk 35 with a minSdk of 21.

### 🐛 Bug fixes

- Fixed the WebKit binary channel check used by session replay. Replay data was always falling back to the slower base64 string transport, and it can now use the binary channel when the device supports it (Android).

### ⚡ Improvements

- The SDK is now built with Android Gradle Plugin 9, Gradle 9.9 and the latest AndroidX libraries (`core-ktx` 1.16.0, `webkit` 1.14.0), while keeping Kotlin language and API version 2.1 so host apps on Kotlin 2.0 and later still compile (Android).
- The SDK now requests App Store reviews through the app's active window scene, in line with current iOS APIs (iOS).
- Builds are compatible with the latest Xcode toolchain (iOS).

### ⚠️ Breaking changes

- The Android SDK now requires `minSdk` 21 and `compileSdk` 35. Update your app's build configuration before upgrading (Android).
- The iOS SDK now requires iOS 15 or later. Support for earlier iOS versions has been dropped, so update your app's deployment target before upgrading (iOS).
- Swift Package Manager installs now need Swift 5.9 tools (Xcode 15 or later) (iOS).

### 📱 Native SDK versions

- 🤖 Android SDK version 5.0.0: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 5.0.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v4.5.0 — 2026-11-24

### 🚀 New features

- Added `Screeb.setAnonymousId(anonymousId)` to adopt the anonymous id your CDP already uses (e.g. Amplitude device id, Segment or RudderStack anonymous id). The visitor stays anonymous. Call it right after `initSdk`; the id must be 5 to 128 characters. Available on both Android and iOS.

### ⚡ Improvements

- Updated the bundled native SDKs to Android 4.5.0 (iOS stays on 4.4.0).

### 🚀 New features

- Surveys and in-app messages can now follow your app's dark mode. The SDK reports the app's appearance, using the device setting or your `AppCompatDelegate` night mode, and updates it live when it changes (Android).
- New `colorScheme` init option (`"light"`, `"dark"` or `"auto"`) and a runtime `Screeb.setColorScheme("dark")` method let you force a scheme or go back to following the app (Android).

### 🐛 Bug fixes

- Flutter apps no longer stall while a platform view such as a WebView is on screen. Screeb no longer reads inside platform views, which could block the UI thread for hundreds of milliseconds per frame. Wrap a platform view in `ScreebId` if you need to target it (Android).
- The file picker now keeps copies of picked files inside its cache directory, even if the app providing the file returns an unusual file name (Android).

### ⚡ Improvements

- Lighter footprint in host apps: the SDK no longer pulls in an outdated coroutines library and old Kotlin standard library variants, and no longer bundles an unused prebuilt library file (Android).

### ⚠️ Breaking changes

- `InitOptions` has a new `colorScheme` constructor parameter, placed after `webViewHardwareLayer`. Kotlin callers are unaffected. Java callers using the positional constructor must add it (`null` keeps the default) (Android).

### 📱 Native SDK versions

- 🤖 Android SDK version 4.5.0: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 4.4.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v4.4.4 — 2026-10-12

### ⚡ Improvements

- Updated the bundled native SDKs to Android 4.4.1 (iOS stays on 4.3.0).

### 🐛 Bug fixes

- Mobile sessions now report the operating system name and version. Previously the OS information was missing, so Android sessions never had an OS recorded. The SDK now sends the Android release alongside the API level (Android).
- Survey widgets and the screenshot editor now respect the status bar, display cutout, and gesture bar. The SDK passes the system bar insets to the survey, so content no longer sits under the clock and the editor toolbar clears the gesture bar (Android).

### 📱 Native SDK versions

- 🤖 Android SDK version 4.4.1: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 4.3.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v4.4.3 — 2026-09-28

### 🐛 Bug fixes

- Fixed a race where picking a file attachment could occasionally fail or drop the picked file, caused by cache cleanup running concurrently with the copy of a newly picked file (Android).
- Session replay no longer gets stuck recording a stale screen after a burst of capture failures (e.g. under heavy GPU load); it now backs off and retries instead of disabling itself for the rest of the session, and recovers any changes made while capture was paused (Android).
- SDK error reports are no longer sent over the network before the SDK is initialized (when consent may not yet be collected), and no longer include command arguments, message contents, or opened links that could carry personal data (Android).
- SDK error reports are no longer sent over the network before `initSdk` runs, since the host app may not have collected consent yet, they now stay local until then. Error messages also no longer include command arguments or other data that could carry visitor identities or properties (iOS).

### ⚡ Improvements

- Session replay adapts more smoothly under sustained memory pressure: pressure now eases gradually rather than staying elevated (and capture quality/cadence reduced) until the next app resume (Android).
- Slightly smoother session replay capture rate under normal conditions (Android).

### 📱 Native SDK versions

- 🤖 Android SDK version 4.4.0: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 4.3.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v4.4.2 — 2026-09-25

### 🐛 Bug fixes

- Screenshot answers no longer capture the iOS screen-sharing "Stop Sharing" overlay — the SDK now waits for that system sheet to be dismissed before grabbing the frame (iOS).
- Session replay recovers on its own if an update is ever lost in transit: a changing screen now gets a fresh keyframe at least every 30 seconds instead of staying wrong for the rest of the session (iOS).
- Session replay no longer misses the last change made right as a screen settles (iOS).
- A brief memory warning no longer keeps session replay (quality, resolution, capture rate) throttled for the rest of the time the app is in the foreground — the throttling now eases back automatically a few seconds after the warning stops recurring (iOS).

### ⚡ Improvements

- Session replay capture does less work for hidden looping animations, duplicate change regions, and paused capture passes, lowering CPU and battery impact with no change in replay fidelity (iOS).

### 📱 Native SDK versions

- 🤖 Android SDK version 4.3.1: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 4.2.1: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v4.4.1 — 2026-09-16

### 🐛 Bug fixes

- Session replay recovers automatically from frames lost due to internal capture limits or delivery hiccups, instead of leaving the replay stuck until an unrelated event forced a resync (Android).

### ⚡ Improvements

- Reduced main-thread work during session replay capture on static screens, accessibility scans, and hidden views, lowering CPU overhead for apps with session replay enabled (Android).

### 📱 Native SDK versions

- 🤖 Android SDK version 4.3.1: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 4.2.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v4.2.0 — 2026-08-24

### 🚀 New features

- Exit-intent surveys now work in native apps: leaving a tracked screen can trigger a survey, as on web. Requires screen tracking (`trackScreen`) instrumentation.
- New "inactivity" targeting rule: trigger a survey after the visitor has stopped interacting with the app for a configured time.

### 🐛 Bug fixes

- Time-based triggers (delay, session duration, inactivity) now fire on time: the native SDKs arm their own timer instead of relying on webview timers, which the OS throttles while the webview is hidden.
- A device without a usable network connection (airplane mode, captive portal, blocked DNS) no longer reports device-side failures as errors; genuine problems are still reported and now identify the workspace they belong to.

### 📱 Native SDK versions

- 🤖 Android SDK version 4.2.0: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 4.2.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v4.1.0 — 2026-08-20

### ⚡ Improvements

- Session replay now adapts to 120 Hz (ProMotion) displays, cutting replay CPU usage roughly in half on those devices while keeping the app fluid.
- Replays no longer start with a blank lead-in — recording begins from the first captured frame.

### 🐛 Bug fixes

- Video, map, and GPU content on Android is now correctly covered by masking and anonymized replay settings.
- Fixed a replay issue where a masked field hidden by a newer screen could leave a gray block on screen.
- Fixed recordings freezing or showing stale content when the app was backgrounded or the device was rotated mid-recording.

### 📱 Native SDK versions

- 🤖 Android SDK version 4.1.0: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 4.1.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v4.0.4 — 2026-08-13

### 🐛 Bug fixes

- Respondents can attach a picture to an answer again on iOS: the attach button opened nothing, and the photo library could end up behind the survey (iOS).
- An audio answer no longer asks for the camera, and refusing one permission no longer takes the whole answer down (Android).
- Recording works on the first attempt instead of failing until the respondent tried again (Android).

### 📱 Native SDK versions

- 🤖 Android SDK version 4.0.4: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 4.0.4: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v4.0.3 — 2026-08-07

### 🐛 Bug fixes

- Fixed rare crashes in the host app while session replay was recording.
- Fixed Screeb links whose token contained special characters being cut off.
- Anonymized session replay no longer leaves text readable on low-resolution captures (Android).

### 📱 Native SDK versions

- 🤖 Android SDK version 4.0.3: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 4.0.3: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v4.0.2 — 2026-07-08

### ⚡ Improvements

- More robust session replay, even under heavy memory pressure.
- Lower CPU and memory usage while recording.
- In-app surveys and messages stay reliably in the foreground.

### 📱 Native SDK versions

- 🤖 Android SDK version 4.0.2: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 4.0.2: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)
