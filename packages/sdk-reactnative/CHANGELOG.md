# Changelog

All notable changes to Screeb React Native SDK (`sdk-reactnative`).

## Unreleased

### 🚀 New features

- New `pauseSdk()` and `resumeSdk()` to suspend Screeb on sensitive screens (for example payment) without ending surveys in progress: what is on screen is hidden and comes back at the same step after resume if its targeting still matches. Starting a survey or message fails while paused.

## v5.1.0 — 2026-12-08

### 🚀 New features

- **`ScreebEmbedView`**: a new component that shows in-page surveys and embedded messages inside your layout. Give it a `name` and target it in Screeb with `#screeb-embed-<name>`. It takes the full width and sizes its height to the widget (0 when nothing is showing). A height set in `style` takes precedence, for fit-to-parent widgets. (#33)
- **Dark mode support**: surveys and messages follow the app's appearance by default (`"auto"`). Force a scheme with the new `colorScheme` init option (`"light"`, `"dark"` or `"auto"`), and change it at runtime with the new `setColorScheme` function. `"auto"` goes back to following the app.

### ⚡ Improvements

- Now bundles the native Screeb iOS SDK 5.1.0 and Android SDK 5.1.0.
- The iOS SDK now ships inside the npm package, so `pod install` no longer fetches it separately from CocoaPods.

### 📱 Native SDK versions

- 🤖 Android SDK version 5.1.0: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 5.1.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

### 📱 Native SDK versions

- 🤖 Android SDK version 5.1.0: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 5.1.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v5.0.0 — 2026-11-25

### ⚡ Improvements

- Now bundles the native Screeb iOS SDK 5.0.0 and Android SDK 5.0.0, picking up the latest native fixes and improvements.
- Android builds are more compatible with recent Android Gradle Plugin versions, including AGP 9 with built-in Kotlin. The library no longer forces its own Gradle plugin or Kotlin versions on your app.

### ⚠️ Breaking changes

- Android now requires `minSdk` 21 and `compileSdk` 35, and builds with Java 17.
- iOS now requires iOS 15 or later.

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

- Added `setAnonymousId()` to adopt the anonymous id your CDP already uses (e.g. Amplitude device id, Segment or RudderStack anonymous id). The current respondent stays anonymous and now uses that id. Call it right after `initSdk`. Works on both iOS and Android; the id must be 5 to 128 characters.

### ⚡ Improvements

- Now bundles the native Screeb iOS SDK 4.4.0 and Android SDK 4.5.0, picking up the latest native fixes and improvements.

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

- Updated the bundled native SDKs to Android 4.4.1 and iOS 4.3.0, picking up the latest native fixes and improvements.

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

- Time-based triggers (delay, session duration, inactivity) now fire on time: the bundled native SDKs arm their own timer instead of relying on webview timers, which the OS throttles while the webview is hidden.
- A device without a usable network connection (airplane mode, captive portal, blocked DNS) no longer reports device-side failures as errors; genuine problems are still reported and now identify the workspace they belong to.

### 📱 Native SDK versions

- 🤖 Android SDK version 4.2.0: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 4.2.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v4.1.0 — 2026-08-20

### ⚡ Improvements

- Now bundles the native Screeb iOS and Android SDK 4.1.0, bringing session replay improvements to React Native apps: replay capture is refresh-rate aware on ProMotion displays (roughly half the CPU cost during recording), and recordings start from the first real frame instead of a blank lead-in.
- Android session replay masking and anonymization now also covers video, maps, and other GPU-rendered surface content.

### 🐛 Bug fixes

- Fixed race conditions in the underlying native SDK that could affect session replay when an app was backgrounded or the device was rotated.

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

## v3.1.0 — 2026-02-12

### ⚡ Improvements

- Added `sessionReplay{start|stop}` commands.
- Added GetIdentity command.
- Return debug/debug targeting results in the command result instead of logs.
- Added file picker support for In-App Messages.
- Improved Session Replay for complex apps. (Android)
- Fixed unassignGroup that was calling assignGroup (iOS)

### 📱 Native SDK versions

- 🤖 Android SDK version 3.1.1: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 3.1.1: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v3.0.0 — 2026-01-13

### ⚡ Improvements

- Session Replay in Beta.
- Added disableMirror to InitOptions to force disable IAM mirroring and Session Replay.
- Ensure webview is not in the accessible tree when it is hidden.

### 📱 Native SDK versions

- 🤖 Android SDK version 3.0.0: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 3.0.2: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.2.1 — 2025-11-20

### ⚡ Improvements

- Fixed Closing IAM builder reopening it.
- Enforce a non-zero size. (Android)

### 📱 Native SDK versions

- 🤖 Android SDK version 2.2.9: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.2.2: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.2.0 — 2025-11-06

### Breaking changes ⚠️

- The `initSdk` method now requires a single `channelId` parameter instead of separate `androidChannelId` and `iosChannelId`.
- Make sure to update your calls to `initSdk` accordingly.

### ⚡ Improvements

- Now using new React Native architecture.
- Enforce a non-zero size. (Android)
- Added startMessage, closeMessage commands.
- Added optional distribution_id param to startSurvey.
- Added optional surveyId param to closeSurvey.

### 📱 Native SDK versions

- 🤖 Android SDK version 2.2.7: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.2.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.1.18 — 2025-10-16

### ⚡ Improvements

- Support In-App Messages.
- Bump min iOS version to 12.0.
- Enforce Screeb to be displayed over sibling views. (Android)

### 📱 Native SDK versions

- 🤖 Android SDK version 2.1.17: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.1.14: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.1.17 — 2025-10-08

### ⚡ Improvements

- Ensure sequential messages consume. (iOS)
- Updated core version. (Android)

### 📱 Native SDK versions

- 🤖 Android SDK version 2.1.14: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.1.13: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.1.11→2.1.16 — 2025-04-17

### ⚡ Improvements

- Fixed Android type.

### 📱 Native SDK versions

- 🤖 Android SDK version 2.1.13: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.1.11: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.1.10 — 2025-02-24

### ⚡ Improvements

- Fixed "SDK is not ready".
- Thread safety fixes.

### 📱 Native SDK versions

- 🤖 Android SDK version 2.1.12: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.1.11: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.1.9 — 2025-01-31

### ⚡ Improvements

- Ensure commands execution orders.

### 📱 Native SDK versions

- 🤖 Android SDK version 2.1.10: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.1.10: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.1.8 — 2024-12-19

### ⚡ Improvements

- Reduce memory usage caused by logging.

### 📱 Native SDK versions

- 🤖 Android SDK version 2.1.9: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.1.9: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.1.7 — 2024-12-09

### ⚡ Improvements

- Fixed case where content is untouchable.

### 📱 Native SDK versions

- 🤖 Android SDK version 2.1.8: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.1.8: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.1.6 — 2024-10-02

### ⚡ Improvements

- Add language parameter

### 📱 Native SDK versions

- 🤖 Android SDK version 2.1.8: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.1.7: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.1.5 — 2024-08-21

### ⚡ Improvements

- Allow async callbacks for `onSurveyDisplayAllowed` and `onMessageDisplayAllowed` hooks.

### 📱 Native SDK versions

- 🤖 Android SDK version 2.1.2: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.1.6: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.1.1→2.1.4 — 2024-07-30

### ⚡ Improvements

- Support new `onSurveyDisplayAllowed` and `onMessageDisplayAllowed` hooks.
- Fixed destroy animation.
- Improved surveys hit boxes. (Android)

### 📱 Native SDK versions

- 🤖 Android SDK version 2.1.2: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.1.6: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.1.0 — 2024-06-18

### ⚡ Improvements

- Improved security
- Improved handling of activities switching. (Android)
- Fixed unwanted insets. (Android)
- Improved surveys hitboxes. (iOS)

### 📱 Native SDK versions

- 🤖 Android SDK version 2.0.38: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.1.1: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.23 — 2024-04-05

### ⚡ Improvements

- Multi-platform support.
- Better handling of window switching. (iOS)
- Improved handling of activities switching. (Android)
- Fixed a possible crash when receiving events. (Android)
- Don't waive webview when not visible. (Android)

### 📱 Native SDK versions

- 🤖 Android SDK version 2.0.35: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.11: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.22 — 2024-02-05

### ⚡ Improvements

- Handle a rare case where a survey is not properly closed.
- Improved commands encoding.
- Switched from `play core` libs to `play review` libs. (Android)
- Fixed a possible crash on old devices. (Android)

### 📱 Native SDK versions

- 🤖 Android SDK version 2.0.31: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.10: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.21 — 2024-01-11

### ⚡ Improvements

- Fixed iOS properties Bool/Int incorrect values.

### 📱 Native SDK versions

- 🤖 Android SDK version 2.0.28: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.9: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.20 — 2024-01-09

### ⚡ Improvements

- Improved context tracking.
- Improved multi-process support. (Android)

### 📱 Native SDK versions

- 🤖 Android SDK version 2.0.28: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.9: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.19 — 2024-01-03

### ⚡ Improvements

- Fixed Close/Init SDK lifecycle. (iOS)

### Native SDK version 📱

- 🤖 Android SDK version 2.0.27: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.8: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.18 — 2023-12-18

### ⚡ Improvements

- Avoid overriding input soft mode on start. (Android)

### Native SDK version 📱

- 🤖 Android SDK version 2.0.27: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.7: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.17 — 2023-12-11

### ⚡ Improvements

- Improve errors reporting.
- Properly handle SSL errors. (iOS)

### Native SDK version 📱

- 🤖 Android SDK version 2.0.26: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.7: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.12→2.0.16 — 2023-12-08

### ⚡ Improvements

- Improve iOS errors reporting.
- Added closeSurvey command.
- Added new param "initOptions" with "isDebugMode" (**iOS only**)
    - ‼️ Should never be used on prod as surveys view will be forced to be on top of the app

### Native SDK version 📱

- 🤖 Android SDK version 2.0.25: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.4: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.11 — 2023-12-06

### ⚡ Improvements

- Let iOS properly detect view controller.

### Native SDK version 📱

- 🤖 Android SDK version 2.0.25: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.3: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.10 — 2023-12-05

### ⚡ Improvements

- Fixed iOS thread.

### Native SDK version 📱

- 🤖 Android SDK version 2.0.25: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.3: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.9 — 2023-12-01

### ⚡ Improvements

- Fixed iOS compilation.

### Native SDK version 📱

- 🤖 Android SDK version 2.0.25: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.3: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.8 — 2023-11-30

### ⚡ Improvements

- Improve compatibility with other webviews.
- Remove few superfluous threads handling.

### Breaking changes 🔨

- Remove the need to call `setAppContext` in onCreate.

### Native SDK version 📱

- 🤖 Android SDK version 2.0.25: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.3: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.7 — 2023-10-27

### ⚡ Improvements

- Fixed an exception and lifecycle when calling closeSdk.

### Native SDK version 📱

- 🤖 Android SDK version 2.0.24: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.3: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.6 — 2023-10-25

### ⚡ Improvements

- Fixed a possible crash during the initialization of the SDK.

### Native SDK version 📱

- 🤖 Android SDK version 2.0.22: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.3: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.5 — 2023-09-01

### ⚡ Improvements

- Fixed a case where survey was not displayed.

### Native SDK version 📱

- 🤖 Android SDK version 2.0.12: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.4 — 2023-09-01

### ⚡ Improvements

- Force keyboard to not overlap survey.
- Improve insets handling.
- Improve thread safety.

### Native SDK version 📱

- 🤖 Android SDK version 2.0.11: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.3 — 2023-08-22

### ⚡ Improvements

- Avoid keyboard to overlap survey.

### Native SDK version 📱

- 🤖 Android SDK version 2.0.7: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.2 — 2023-08-18

### ⚡ Improvements

- Fixed surveys not showing in some cases.

### Native SDK version 📱

- 🤖 Android SDK version 2.0.3: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.1 — 2023-08-16

### ⚡ Improvements

- Improved compatibility with other webviews plugins.

### Native SDK version 📱

- 🤖 Android SDK version 2.0.2: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v2.0.0 — 2023-08-04

### ⚡ Improvements

- The SDK has been rewritten from scratch to provide greater stability, instant updates of Screeb features, and be even lighter.
- Improved Android React native compatibility.
- New feature called hooks.

### Native SDK version 📱

- 🤖 Android SDK version 2.0.1: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.0: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v1.0.0-rc.2 — 2023-07-31

### ⚡ Improvements

- The SDK has been rewritten from scratch to provide greater stability, instant updates of Screeb features, and be even lighter.
- Improved Android React native compatibility.

### Native SDK version 📱

- 🤖 Android SDK version 2.0.0-rc.2: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.0-rc.3: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v1.0.0-rc.1 — 2023-07-05

### ⚡ Improvements

- The SDK has been rewritten from scratch to provide greater stability, instant updates of Screeb features, and be even lighter.

### Native SDK version 📱

- 🤖 Android SDK version 2.0.0-rc.1: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 2.0.0-rc.3: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v0.8.21 — 2023-06-12

### Improvement 🚀

- Fixed unhandled exception in Android internal coroutine.

### Native SDK version 📱

- 🤖 Android SDK version 1.13.7: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 1.13.2: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v0.8.20 — 2023-06-07

### Improvement 🚀

- Added new "Range rating" type of questions.
- Fixed crash when host can't be resolved.

### Native SDK version 📱

- 🤖 Android SDK version 1.13.5: [Release Notes](https://developers.screeb.app/sdk-android/changelog)
- 🍎 iOS SDK version 1.13.2: [Release Notes](https://developers.screeb.app/sdk-ios/changelog)

## v0.8.19 — 2023-05-11

### Improvement 🚀

- Updated gradle to 7.6 and update dependencies.
- Types declaration.

## v0.8.16 — 2023-04-28

### Improvement 🚀

- `startSurvey` command now accepts the `ignoreSurveyStatus` argument (default: true).
- Fixed multiple "End survey" buttons.

## v0.8.15 — 2023-03-31

### Improvement 🚀

- Dependency update: vanniktech/Emoji.
- Better log management.
- Improved error handling.

## v0.8.14 — 2023-03-10

### Improvement 🚀

- Fixed Validation event and group name
- Fixed Disable Automatic screen detection

## v0.8.13 — 2022-02-24

### Improvement 🚀

- Added debug and debugTargeting commands.
- Added resetIdentity command.
- Added closeSdk command.
- Fix survey closing on reduced mod.
- Build IOS SDK with xcode 13.2.1 and Swift 5.5.2 (1300.0.47.5) to fix compilation issue and support swift version 5.5.2+.
- Update example by upgrading react/react native version and gradle version.

## v0.8.12 — 2022-12-22

### Improvement 🚀

- Fix crash on unexpected question/answer flow
- Fix unexpected behavior on response closing
- Dependencies update (Android)

## v0.8.11 — 2022-10-29

### Improvement 🚀

- Make targeting more reliable in order to **not** trigger survey in corner-case.

## v0.8.9 — 2022-10-18

### Improvement 🚀

- Replace numeric emojis by custom svg
- Survey superposition on the app.
