# Cadence Download Page

Standalone static download website for **Cadence** (`com.nahid.cadence`), completely separated from the `docket` app repository.

## Contents

- `index.html` — Download landing page
- `styles.css` — Graph-paper analog theme (light/dark) matching Cadence
- `script.js` — Theme toggle, interactive screenshot gallery, lightbox, checksum copy
- `assets/` — App logo, favicon, and on-device screenshots
- `downloads/cadence-v1.0.0-debug.apk` — Android debug APK (`6.45 MB`)

## Connecting GitHub & Auto-Download APK

Open `script.js` and edit `CONFIG` at the top:

```js
const CONFIG = {
  githubUrl: 'https://github.com/your-username/your-repo',
  apkDownloadUrl: 'https://github.com/your-username/your-repo/releases/latest/download/cadence.apk',
};
```

- All GitHub buttons/links update automatically from `githubUrl`.
- All Download buttons update automatically from `apkDownloadUrl`.
- If `apkDownloadUrl` is left blank while `githubUrl` is set, the page queries the GitHub Releases API for the latest `.apk` asset and auto-fills its download URL, version tag, filename, size, and SHA-256 digest (when available).
- If both are blank, it falls back to `downloads/cadence-v1.0.0-debug.apk`.
