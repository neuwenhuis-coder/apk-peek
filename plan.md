# APK Peek — implementation plan

## Product and scope

Build a standalone, read-only Android app for Android 8 (API 26) and newer. The user selects an APK with Android’s system document picker. The app reads the file locally and displays the package name, version, minimum SDK, and requested permissions. It does not upload, modify, install, or execute the APK.

Add a separate Expo token-entry page as a plain UI only. The value is masked by default, held only in screen memory, cleared when leaving the page, and is not validated, persisted, transmitted, or used to connect to Expo. No API key or service configuration is required.

Use the user's punchier Manus brand copy in the repository README and a new in-app About screen. Keep sober wording for store/docs audiences, preserve the README's Privacy and safety section position, and disclose that picker-cache cleanup runs in `finally` for successful and handled-error paths but cannot run if Android terminates the process mid-read.

## Implementation and data flow

Use the initialized Expo Router / React Native / TypeScript project. `expo-document-picker` selects and copies the chosen document into the app cache. `expo-file-system` reads the temporary copy as bytes (not a Base64 string), and `fflate` extracts only `AndroidManifest.xml` from the ZIP archive while rejecting manifests larger than 16 MB before inflation. A small parser decodes the Android binary XML string pool and start-element attributes. The resulting metadata stays in memory; the temporary picker copy is deleted after inspection. No backend request, database, analytics, network upload, broad storage permission, or persistent APK copy is used.

Set the Android minimum SDK to API 26. Keep the Expo native APK build to the supported Dashboard build action; do not attempt a local Android release build inside the Sandbox. Claim an APK artifact only after that action returns a successful build result.

## Project structure

- `app/(tabs)/index.tsx`: APK picker, progress/error/empty states, metadata summary, permission list, and links to the token utility and About screen.
- `app/about.tsx`: local About page using the Manus copy plus sober factual/privacy details.
- `app/token.tsx`: separate local-only Expo token-entry page with masked input, show/hide and clear controls, and return navigation.
- `lib/apk-inspector.ts`: bounded selective ZIP extraction, Android binary XML parsing, and typed metadata result.
- `app.config.ts`: Android API 26 minimum SDK and the existing app identity.
- `assets/images/`: launcher and adaptive-icon artwork.
- `plan.md` and `TODO.md`: implementation choices and deliverable criteria.

## Design

Three possible directions (sampled from the low-probability tail):

- **Field-notes instrument panel** — compact, precise labels and a dark ink / mint palette (0.06).
- **Warm archivist’s index** — paper tones, restrained rules, and quiet green accents (0.03).
- **Bright utility console** — clean white surfaces with vivid blue controls (0.08).

Choose **Field-notes instrument panel**. Use a deep ink background, warm off-white type, and mint action accents. Keep the single primary action prominent, with file identity and scan results in clearly separated cards. Use restrained monospaced styling for package identifiers and permission strings. Plain language should reinforce that the APK remains on the device. Use short labels, generous tap targets, and a scrollable result view for long permission lists. The launcher mark is a simple package-file symbol with an inspection lens and no text.

## Parsing behavior

Read only the archive’s `AndroidManifest.xml`. Extract the root package name, version name/code, and `uses-sdk` minimum. Treat omitted minimum SDK as Android’s default value of 1. List `uses-permission*` entries in a sorted, scrollable list with duplicates removed. Invalid ZIP files, missing manifests, or malformed binary XML produce a recoverable error. The picker’s cached copy is removed after reading. Web preview may show the screen, but reports that APK inspection is available in the Android build.
