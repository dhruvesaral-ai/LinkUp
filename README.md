This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Vibelo

Social app for discovering people, chatting, and one-to-one voice calls. Brand assets live in `assets/brand/`. UI follows Hallmark **Sticker** tokens in `src/theme/tokens.ts`.

## Libraries

| Package | Role |
| --- | --- |
| `@react-navigation/*` | Tabs + stack (chat & call flows) |
| `@react-native-async-storage/async-storage` | Device-only profile location and photo |
| `react-native-keychain` | Secure backend session storage |
| `@react-native-google-signin/google-signin` | Google ID tokens for the backend |
| `react-native-agora` and `socket.io-client` | Voice audio and live text messages |
| `react-native-vector-icons` | Tab and action icons (Feather) |
| `react-native-reanimated` + `react-native-gesture-handler` | List reveals, call pulse |
| `react-native-worklets` | Reanimated peer |

## App map

- **Onboarding** — Google sign-in, backend account creation, and profile completion
- **Discover** — backend profiles and active creators
- **Chats** — direct messages, creator-pass checks, and catalog pricing
- **Calls** — incoming voice invites and Agora audio
- **Profile** — creator mode, tagline, and sign-out

## Backend setup

Frontend API calls live in `src/services`. Endpoint classes share the HTTP methods in `api-method.ts`, and protected calls use the session managed by `auth.service.ts`.

- Start `vibelo-backend` with PostgreSQL and apply its migrations. The API reference is at `/docs`.
- Set `GOOGLE_WEB_CLIENT_ID` in the backend. Register the Android OAuth client with application ID `com.vibelo` and the build's signing SHA-1. For iOS, set `GOOGLE_IOS_CLIENT_ID` in the backend and `GOOGLE_IOS_REVERSED_CLIENT_ID` as an Xcode build setting. Use the same iOS bundle ID in Google Cloud and Xcode.
- For Android development against a local backend, set the origin in `src/services/config.ts` to `http://127.0.0.1:3000` and run `adb reverse tcp:3000 tcp:3000` on each USB-connected phone. Use the hosted HTTPS origin when building an APK for testers.
- Rebuild the app after installing its native dependencies. For voice, set the Agora App ID and certificate in the backend. Grant microphone access and open the Calls tab on the invited creator's device.

Checkout, photo uploads, video calls, and creator payouts need their own backend APIs.

### Test with a shared Android APK

Build the APK against a hosted HTTPS backend with test sign-in enabled and its test accounts seeded. Share the APK and give testers the backend's test access key privately. Testers can connect from their own devices without USB or Metro.

On the welcome screen, enter the backend's test access key below **Continue with Google**. Choose **Use test account A** on one device and **Use test account B** on the other. For voice testing, open **Calls** on the receiving device before starting the call.

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
