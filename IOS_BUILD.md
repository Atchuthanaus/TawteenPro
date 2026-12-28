# TawteenPro on iPhone and iPad

The app is already set up for iOS (`ios.bundleIdentifier` is `ae.masari.mobile` and the
live-audio module has an iOS implementation), so no code conversion is needed.
`npx expo prebuild --platform ios` generates the Xcode project cleanly (checked on this branch).

### What only the team can do
1. **Apple Developer Program** membership (paid, yearly) for whoever publishes the app.
2. **Expo account** (free) for EAS Build, which builds iOS apps in the cloud without a Mac.
3. **Google Cloud:** an iOS OAuth client for `ae.masari.mobile`; put its ID in
   `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` and its reversed client ID in `app.json`
   (`iosUrlScheme` and `ios.infoPlist.CFBundleURLTypes`). Add the iOS app in Firebase too.

### Build steps (no Mac needed)
```bash
npm install
npx eas-cli login
npx eas-cli init                      # links the project to the Expo account once
# Add every EXPO_PUBLIC_* value from .env.example as EAS environment variables
# (expo.dev → project → Environment variables), because .env.local is not uploaded.
npx eas-cli build --platform ios --profile preview      # test build for registered iPhones
npx eas-cli build --platform ios --profile production   # App Store / TestFlight build
npx eas-cli submit --platform ios --profile production  # uploads to TestFlight
```
`eas.json` in this repository defines the three profiles. EAS asks for the Apple Developer
login the first time and can create the signing certificate and provisioning profile.

### Alternative with a Mac
Install Xcode, then `npx expo prebuild --platform ios` and `npx expo run:ios --device`.

### Before sharing with judges
- Test on a real iPhone: microphone permission, live voice, camera and photo picker,
  résumé upload and the Google sign-in return to the app.
- **Apple Silicon Macs** (M1 or newer) can install the iPad version from TestFlight or the
  Mac App Store if "iPhone and iPad apps on Apple Silicon Macs" stays on in App Store Connect.
- Android is unchanged. Its release build is signed outside Gradle on purpose
  (`plugins/withUnsignedRelease.js`), so keep the team's current Android signing step.
