<p align="center">
  <a href="https://screeb.app" alt="Screeb">
    <img src="https://raw.githubusercontent.com/ScreebApp/sdk/master/packages/sdk-reactnative/readme/screeb-logo.svg" alt="Logo" height="120px" style="margin-top: 20px;"/>
  </a>
</p>
<h1 align="center">@screeb/react-native</h1>
<p align="center">
  Screeb's mobile sdk for React Native (Android &amp; iOS).

  <b>Continuous Product Discovery, Without the Time Sink.</b>

  <a href="https://screeb.app" alt="Screeb">Screeb</a> is the only Continuous Product Discovery platform that lets you analyse users' behaviour, ask in-app questions, recruit people for interviews and analyse data in a blink with AI.
</p>

<p align="center">
  <a href="https://github.com/ScreebApp/sdk/actions/workflows/ci.yml" alt="ci">
    <img alt="ci" src="https://github.com/ScreebApp/sdk/actions/workflows/ci.yml/badge.svg">
  </a>
  <a href="https://www.npmjs.com/package/@screeb/react-native" alt="version">
    <img alt="npm screeb/react-native" src="https://img.shields.io/npm/v/@screeb/react-native">
  </a>
  <a href="https://cocoapods.org/pods/Screeb" alt="CocoaPods">
    <img src="https://img.shields.io/cocoapods/v/Screeb.svg?style=flat" alt="Cocoapods">
  </a>
  <a href="https://search.maven.org/search?q=g:%22app.screeb.sdk%22%20AND%20a:%22survey%22" alt="Maven Central">
    <img src="https://img.shields.io/maven-central/v/app.screeb.sdk/survey.svg?label=Maven%20Central" alt="Maven Central">
  </a>
  <a href="https://opensource.org/licenses/MIT">
    <img src="https://img.shields.io/badge/license-MIT-purple.svg" alt="License: MIT">
  </a>
<img alt="downloads" src="https://badgen.net/npm/dw/@screeb/react-native" />
</p>


## Installation

This library is published in the NPM registry and can be installed using any compatible package manager.

```bash
npm install @screeb/react-native --save

# For Yarn, use the command below.
yarn add @screeb/react-native
```

For iOS, also run:

```bash
cd ios && pod install
```

## Usage

Basic usage:

```ts
import { initSdk, setIdentity } from '@screeb/react-native';

// Initialize Screeb SDK
initSdk("<channel-id>");

// Optional: identify visitor
setIdentity("<user-id>", {
  firstname: "<user-firstname>",
  lastname: "<user-lastname>",
  plan: "<user-plan>",
  age: 42,
  authenticated: true,
});
```

In-page surveys and embedded messages show in a slot inside your layout. Target it in Screeb with `#screeb-embed-<name>`:

```tsx
import { ScreebEmbedView } from '@screeb/react-native';

// Full width, and as tall as the widget (0 when nothing shows).
<ScreebEmbedView name="home" />
```

### Dark mode

Surveys and messages follow the app's appearance by default (`"auto"`). Force a scheme with the
`colorScheme` init option (`"light"`, `"dark"` or `"auto"`) and change it at runtime with
`setColorScheme`; `"auto"` follows the app again. A theme without dark values always renders light.
Requires the native Screeb SDKs 5.0.0 or later.

```ts
import { initSdk, setColorScheme } from '@screeb/react-native';

initSdk("<channel-id>", undefined, undefined, undefined, { colorScheme: "dark" });

// Later, when the user switches theme
setColorScheme("light");
```

For working examples, see:
- [React Native CLI example](https://github.com/ScreebApp/sdk/tree/master/examples/example-reactnative)
- [Expo example](https://github.com/ScreebApp/sdk/tree/master/examples/example-expo)

For further information, see [our developer documentation](https://developers.screeb.app/sdk-react-native/install).

## Run examples

### React Native CLI example

```sh
npm install

cd examples/example-reactnative/ios
pod install
cd ../../..

npm run android --workspace=example-reactnative
npm run ios --workspace=example-reactnative
```

### Expo example

The Expo project lives in `example-expo`. It builds a full native binary (Expo Go will not load custom native modules).

```sh
npm install

npm run prebuild --workspace=example-expo
npm run ios --workspace=example-expo   # or android

# in another terminal, from the repo root
npm run example:expo --workspace=@screeb/react-native
```

Re-run `prebuild` whenever native configuration changes. Use `npm run prebuild --workspace=example-expo -- --clean` if you need to fully regenerate the iOS/Android projects.

## Changelog

[See here.](https://developers.screeb.app/sdk-react-native/changelog)

## Support

For any issues, please contact our support team at support@screeb.app.

## Contributing

All third party contributors acknowledge that any contributions they provide will be made under the same open source license that the open source project is provided under.

## License

Released under [MIT License](https://github.com/ScreebApp/sdk/blob/master/LICENSE).
