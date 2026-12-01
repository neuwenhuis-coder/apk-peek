# APK Peek

A standalone, read-only Android APK inspector. Choose an APK from device storage to view its package name, version, minimum Android SDK, and declared permissions.

## Features

- Opens Android’s system document picker to select one APK.
- Reads only the APK’s `AndroidManifest.xml` from its ZIP archive.
- Displays package name, version name and code, minimum SDK, and a sorted list of declared permissions.
- Reports Android’s default minimum SDK when the manifest does not specify one.
- Shows recoverable errors for invalid APKs or unreadable manifests.

## Compatibility

- **Android 8.0 (API 26) and newer.** The configured Android `minSdkVersion` is 26.
- APKs larger than 150 MB are not read.
- Manifest entries larger than 16 MB are rejected before decompression.

## Privacy and safety

APK inspection runs locally on the device. The selected APK is not uploaded, modified, installed, or executed. The picker’s temporary cached copy is deleted after inspection. The app does not request broad storage access or network permission.

## Use the app

1. Open APK Peek on an Android device.
2. Tap **Choose APK** and select a file from device storage.
3. Review the package details and requested permissions.

The report covers manifest metadata only; it is not a malware scan and does not assess the safety of an APK.

## Development checks

This project uses Expo, React Native, TypeScript, and Vitest.

```sh
pnpm install
pnpm check
pnpm test
```

A native Android release APK is produced through the project’s supported Manus Dashboard build flow. The native build configuration uses Android API 26 as its minimum SDK. No APK binary is included in this source repository.
