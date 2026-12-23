# Xentra People — React Native / Expo UI

This is the React Native UI migration of the Kotlin / Jetpack Compose app in `../app`.
The Android source remains intact. This folder is a separate Expo project; the root Gradle app does not load it.

## Open the UI later

Requires Node.js 22.13 or newer and an Expo Go version supporting Expo SDK 58.

```sh
cd expo-app
npm install
npx expo install --check
npm start
```

Scan the QR code using Expo Go. The `start`, `android`, and `ios` scripts start Metro / open Expo Go; they do not compile native binaries. See the APK section below for the native build command and current build status.

## Build an Android APK

An installable Android preview is configured in `eas.json`. The `preview` profile creates an APK with the JavaScript bundled inside it, so it does not need Metro or Expo Go. The `production` profile creates an AAB for a future store release. Neither profile submits the app to a store.

From `expo-app`, with working internet access:

```sh
npm install
npx expo install --check
npx eas-cli@latest login
npm run build:android
```

The first build may ask to create/link the Expo project and generate an Android signing key. EAS provides an APK download link after a successful cloud build. The scripts set `EAS_NO_VCS=1` because this downloaded source folder has no Git repository. They do not require changes to the original Kotlin app.

The build was attempted in this session, but dependency installation failed with `ENOTFOUND registry.npmjs.org`. The local Android SDK directory also has no installed platforms or build tools. An EAS cloud build was then attempted; its CLI stopped at startup because this restricted session cannot create its settings directory (`EPERM` for the EAS preferences folder). No cloud build was submitted and no APK has been produced here. Run the commands above from your own terminal, where npm network access and the EAS settings directory are available.

The UI remains independent of the backend language. A Java backend can later provide authentication, employee, attendance, document, and request APIs. No Java server or API connection has been added as part of the UI build setup.

Choose **Explore demo** on the sign-in screen. Email/password validation is implemented, but the Sign In action reports that account authentication is not connected. Do not enter real credentials in the UI preview.

## Screens and interactions

| Original Compose screen | React Native screen | Included behavior |
| --- | --- | --- |
| `SignInScreen.kt` | `src/screens/SignInScreen.jsx` | Email/password fields, show/hide password, validation, employee requirements sheet, explicit demo entry |
| `HomeScreen.kt` | `src/screens/HomeScreen.jsx` | Greeting, attendance card, live demo work timer, clock out / resume, quick actions, notifications sheet, overtime form |
| `AttendanceScreen.kt` | `src/screens/AttendanceScreen.jsx` | Date calendar, empty state, daily totals, punch history, attendance details, change-request form |
| `ClockInScreen.kt` | `src/screens/ClockInScreen.jsx` | Real camera selfie or explicit sample selfie, optional foreground GPS capture, permission/error states, local demo clock-in |
| `AttendanceDetailScreen.kt` | `ClockInDetailScreen` in the same file | Selfie preview, captured location, device/date/time, completion navigation |
| `SitePassScreen.kt` | `src/screens/SitePassScreen.jsx` | Three original stacked pass designs, swipe/arrows to cycle, coming-soon notice |
| `ProfileScreen.kt` | `src/screens/ProfileScreen.jsx` | Local profile photo selection/crop, contact sheets and clipboard, sample documents, bank account sheet, logout confirmation |
| `AllDocumentsScreen` | `src/screens/DocumentsScreen.jsx` | Search, categories, sorting, sample document preview |
| `SettingsScreen.kt` | `src/screens/SettingsScreen.jsx` | Preferences and app information |
| `NotificationSoundScreen.kt` | `NotificationSoundScreen` in the same file | Six original alert tones, audio preview, volume, locally saved preference |

The shared components preserve the original brand colors, SF Pro fonts, vector icons, and SVG illustrations. Open **Work site requirements** on the clock-in screen to inspect sample location, geofence, Wi-Fi, shift, and assigned-site sheets. Layouts are adapted to React Native; exact visual parity has not been verified on a device. The native PDF renderer, system sound option, draggable sound slider, and native image cropper have not been ported one-for-one. Expo's image picker supplies photo editing instead.

## UI scope and integration boundaries

- All displayed employee, bank, document, shift, and site information is sample data. No Supabase credentials are required or included.
- Clock-ins, clock-outs, photos, and captured coordinates stay in memory. Exiting the demo or restarting the app clears them. Location capture does **not** validate a company geofence. Photos are **not** verified or uploaded.
- Overtime and correction forms validate input and show a preview confirmation. They do not submit requests.
- Sample documents contain no real files; authenticated PDF preview/download remains to be integrated.
- Apply Leave, Get Claims, and Payslips remain informational shortcuts, as in the current Android source.
- Notification preferences are stored locally and affect preview audio only. They do not configure operating system notification channels.
- Backend authentication, employee APIs, Supabase storage, device registration, Wi-Fi BSSID rules, shift rules, trusted server time, push notifications, Room/offline queue sync, auto clock-out, and background workers still use the existing Kotlin implementation and require a separate React Native service migration.

## Source layout

`App.jsx` loads fonts and switches between authentication, four tabs, and subpages. `src/state/AppContext.jsx` owns demo state and sound preferences. `src/components` contains common UI and form components. `src/screens` contains the screens. `src/theme.js` contains the original design tokens.

The illustrations are exported as JavaScript string modules so `react-native-svg` can render them locally without a custom Metro transformer or network requests. To regenerate icons/artwork/fonts/tones from the original Android source:

```sh
python3 scripts/convert_assets.py
```

All Expo application source now uses JavaScript: UI components use `.jsx`; the entry point, data, artwork modules, theme, and utilities use `.js`. Type annotations, type-only imports, and TypeScript dependencies have been removed. `jsconfig.json` provides editor configuration.

The conversion is checked for syntax, local imports, asset references, and equivalent runtime code. Device visual verification and a Metro run remain pending because dependency installation is blocked by npm network access in this session.
