# EveryCoo: Learn & Play

A calm, ad-free learning and play app for children aged about 6 months to 5 years, played with a parent.
The sister app of EveryCoo. Preact + Vite + Capacitor (Android).

- `npm run dev`: the app in a browser
- `npm test`: quick checks
- `npm run build && npx cap sync android`, then `cd android && ./gradlew assembleDebug`: a debug APK
- `python3 -I scripts/cut-mascot.py`: re-cut Coo's frames from `branding/mascot-sheets/`

Docs: [features](FEATURES.md) · [changelog](CHANGELOG.md) · [next](NEXT.md) · [privacy](docs/PRIVACY.md) ·
[EveryCoo link](docs/LINK.md) · [Play Console answers](docs/PLAY-CONSOLE.md)

## CI secrets

The repository is public: no key material is ever committed (CI fails if it is). Add these under
Settings → Secrets and variables → Actions:

| secret | what |
|---|---|
| `SIDELOAD_KEYSTORE_B64` | the keystore EveryCoo's own APKs are signed with, base64 (`base64 -w0 file`) |
| `SIDELOAD_KEYSTORE_PASSWORD` | its store password |
| `SIDELOAD_KEY_ALIAS` | its key alias |
| `SIDELOAD_KEY_PASSWORD` | its key password (can be left out if the same as the store password) |
| `UPLOAD_KEYSTORE_B64` | the Play upload keystore, base64: EveryCoo's can be reused |
| `UPLOAD_KEYSTORE_PASSWORD` · `UPLOAD_KEY_ALIAS` · `UPLOAD_KEY_PASSWORD` | as for EveryCoo |

Without the `SIDELOAD_*` secrets CI still builds and checks, but doesn't publish the APKs, and the OG build's
in-app updates have nothing to find (every build must be signed with the same key to install over the last).
