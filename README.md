# APK Peek

**Drop an APK in. Get the receipts.**

Package name, version, min SDK, and every permission the thing dares to ask for — read straight off the manifest, on-device, in seconds.

No uploads. No installs. No execution. Just the truth about what the file wants access to, and nothing leaving your phone.

## Features

- Opens Android’s system document picker to select one APK.
- Reads only the APK’s `AndroidManifest.xml` from its ZIP archive.
- Displays package name, version name and code, minimum SDK, and a sorted list of declared permissions.
- Reports Android’s default minimum SDK when the manifest does not specify one.
- Shows recoverable errors for invalid APKs or unreadable manifests.
- Includes an optional Expo token-entry screen. It is a local input field only and does not connect to Expo.

## Compatibility

- **Android 8.0 (API 26) and newer.** The configured Android `minSdkVersion` is 26.
- APKs larger than 150 MB are not read.
- Manifest entries larger than 16 MB are rejected before decompression.

## Privacy and safety

APK inspection runs locally on the device. The selected APK is not uploaded, modified, installed, or executed. The Android configuration blocks network permission, and file access comes from the user’s system document-picker selection rather than all-files access. The token value stays in screen memory and is not validated or sent; it is cleared when leaving the page.

The picker creates a temporary cached copy of the selected APK. After the copy is available, the app attempts to delete it in a `finally` cleanup after inspection, including handled read errors. Deletion is best-effort. If Android terminates the process mid-read, the cleanup code cannot run, so the copy may remain in app cache until Android reclaims it; immediate deletion cannot be guaranteed in that case.

## Use the app

1. Open APK Peek on an Android device.
2. Tap **Choose APK** and select a file from device storage.
3. Review the package details and requested permissions.

The report covers manifest metadata only; it is not a malware scan and does not assess the safety of an APK.

## Token entry

The optional token page is a plain local-only input screen. It masks the value by default and lets you reveal or clear it. The token is not validated, saved, or sent anywhere and is cleared when you leave the page. This screen does not sign in to Expo or use EAS, so no API key is needed.

## Store listing copy

**Sober description:** A standalone, read-only Android APK inspector. Pick an APK from device storage to read its package name, version, minimum SDK, and declared permissions — entirely on-device.

**Short description (80 characters maximum):** `Read-only on-device APK inspector: package, version, SDK, permissions.`

## Development checks

This project uses Expo, React Native, TypeScript, and Vitest.

```sh
pnpm install
pnpm check
pnpm test
```

A native Android release APK is produced through the project’s supported Manus Dashboard build flow. The native build configuration uses Android API 26 as its minimum SDK. No APK binary is included in this source repository.
