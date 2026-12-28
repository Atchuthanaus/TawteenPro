# TawteenPro (Masari) in Chrome, on Mac, and on iPhone/iPad

## 1. Run the web version in Chrome (for testing)

You need Node.js 22 or newer and this repository on your computer.

```bash
npm install
cp .env.example .env.local      # then fill in the real EXPO_PUBLIC_* values
npm run web                     # opens http://localhost:8081 in your browser
```

Open http://localhost:8081 in Chrome. The same address works in Safari or Chrome on a Mac.

To make a static build you can host anywhere (Firebase Hosting, Netlify, Vercel, Cloud Run):

```bash
npm run build:web               # writes the site to dist/
npx serve -s dist               # quick local check of the built site
```

`dist/` is a single-page app, so the host must send every unknown path to `index.html`
(for Firebase Hosting: a rewrite of `**` to `/index.html`).

## 2. One-off setup the web version needs

These are settings outside this repository. Nothing secret goes in the code.

1. **Firebase → Authentication → Settings → Authorized domains:** add `localhost` and the
   domain you host the web build on. Google sign-in on the web uses Firebase's popup and
   fails on any domain that isn't listed.
2. **Google Cloud → APIs & Services → Credentials → the Web client** (the one in
   `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`): add the same origins under *Authorized JavaScript origins*.
3. **Backend (FastAPI on Cloud Run):** browsers only allow calls the server permits, so the
   API needs CORS for the web origins, for example:

   ```python
   from fastapi.middleware.cors import CORSMiddleware
   app.add_middleware(
       CORSMiddleware,
       allow_origins=["http://localhost:8081", "https://<your-web-domain>"],
       allow_credentials=False,
       allow_methods=["*"],
       allow_headers=["Authorization", "Content-Type"],
   )
   ```
4. `.env.local` holds only the public `EXPO_PUBLIC_*` values listed in `.env.example`.
   It is ignored by git and must never be committed.

## 3. What is different on the web

| Area | Phone app | Web (Chrome / Safari on Mac) |
| --- | --- | --- |
| Google sign-in | Native Google Sign-In SDK | Firebase Google popup (`services/googleOAuthService.web.ts`) |
| Firebase session | SecureStore (keychain) | Firebase browser storage, IndexedDB (`lib/firebaseAuth.web.ts`) |
| Backend token | SecureStore (keychain) | `sessionStorage`, cleared when the tab closes (`services/secureTokenStorage.web.ts`) |
| Live voice and Live Interview Studio | Native duplex audio module | Shown as unavailable; the module is native-only |
| File uploads (résumé, photo, guidance attachments) | Native multipart upload | Browser `FormData` upload (`services/apiClient.ts`, `services/onboardingApi.ts`) |
| Opening generated PDF / PowerPoint / lecture files | Device file viewer | Not yet supported: these screens save to device storage, which browsers don't have |
| Reminders | Local notifications | Not scheduled (already skipped by `services/studentReminders.ts`) |
| Everything else | — | Same screens and code |

Metro picks the `*.web.ts` file automatically when building for web, so the Android and iOS
builds are unchanged.

## 4. iPhone, iPad and Apple Silicon Macs (native)

The app is already set up for iOS (`ios.bundleIdentifier` is `ae.masari.mobile` and the
live-audio module has an iOS implementation), so no code conversion is needed. What it needs:

1. **Apple Developer Program** membership (paid, yearly) for the team or company that will publish it.
2. **An iOS OAuth client** in Google Cloud for `ae.masari.mobile`, set as
   `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`, and its reversed client ID in `app.json`
   (`iosUrlScheme`), plus the iOS app added in Firebase.
3. **A build**, either:
   - **EAS Build (no Mac needed):** `npx eas-cli build --platform ios`, then
     `npx eas-cli submit --platform ios` to send it to TestFlight; or
   - **A Mac with Xcode:** `npx expo prebuild --platform ios` and `npx expo run:ios`.
4. **TestFlight** to share test builds with the team, then App Store review to publish.
5. **Apple Silicon Macs** (M1 or newer) can install the iPad version from TestFlight or the
   Mac App Store, if "iPhone and iPad apps on Apple Silicon Macs" is left on in App Store Connect.
   Intel Macs use the web version.
6. Test on a real iPhone first: microphone permission, the live audio module, camera and
   photo picker, document upload, and the Google sign-in return to the app.
