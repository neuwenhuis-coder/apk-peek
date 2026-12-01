# TODO

- [x] **Select an APK locally** — From the inspector screen, the user can open Android’s system file picker and choose an APK from device storage. The selected APK is read locally; the app does not upload it, modify it, install it, or execute it.
- [x] **Show the requested package details** — For a valid selected APK, display its package name, version, and minimum SDK. If package metadata cannot be read, show a clear error and allow another file to be selected.
- [x] **List declared permissions** — Display the APK’s declared permissions in a scrollable list, or clearly say when it declares none.
- [x] **Support Android 8 and later** — Configure the Android app minimum SDK as API 26 and use native APIs available on that level.
- [x] **Provide a plain Expo token-entry page** — Add a separate page where a user can paste a token; mask it by default with an option to reveal or clear it. Keep the value only in page memory, clear it when leaving the page, and do not validate, save, transmit, or connect it to an external service. No API key is required.
- [x] **Use the requested Manus brand voice** — Put the supplied Manus-toned intro in the repository README and the app’s About screen; use the sober description for store/docs copy; preserve the Privacy and safety section’s placement; include the supplied store short description at no more than 80 characters; and state that picker-cache cleanup is attempted after success/handled errors but cannot be guaranteed if Android terminates the process mid-read.
- [ ] **Provide a native Android APK artifact** — Keep the project ready for the supported Dashboard APK build; mark complete and link the APK only after the native build succeeds and provides an artifact.
