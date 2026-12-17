# Grade Unboxing

Browser extension (Chrome and Firefox, built with WXT) that hides grades on https://fsweb.no/studentweb/resultater.jsf and replaces each one with an "Open case" button. Opening the case plays a case-opening animation and reveals the grade.

> [!NOTE]
> **[AI:X](https://0rwx.com/)** AI is used to write and edit code for this extension. However, strict linting and testing rules keep the code quality high, and every change is tested in real use before it is merged.

## Installation

1. Build the package: `bun run zip` (Chrome) or `bun run zip:firefox` (Firefox).
2. Unzip `.output/grade-unboxing-*-chrome.zip` (or `.output/grade-unboxing-*-firefox.zip`) into a folder.
3. Load the folder:
   - Chrome: `chrome://extensions` → enable "Developer mode" → "Load unpacked".
   - Firefox: `about:debugging#/runtime/this-firefox` → "Load Temporary Add-on…" → select `manifest.json` in the folder.
4. Open https://fsweb.no/studentweb/resultater.jsf and log in.

### Firefox: unsigned install (permanent)

Temporary add-ons are removed when Firefox restarts. To keep the extension between restarts, install the unsigned zip:

1. Open `about:config` and accept the warning.
2. Search for `xpinstall.signatures.required` and set it to `false`.
3. Open `about:addons` → gear icon → "Install Add-on From File…" → select `.output/grade-unboxing-*-firefox.zip`.

Notes:

- Firefox Developer Edition, Nightly and unbranded builds honour this preference. Firefox Release and Beta ignore it and reject unsigned add-ons. Use "Load Temporary Add-on" there instead.
- The preference does not affect add-ons that are already signed.

## Commands

| Command                 | Purpose                                     |
| ----------------------- | ------------------------------------------- |
| `bun install`           | Install dependencies and generate WXT types |
| `bun run dev`           | Run in development mode (Chrome)            |
| `bun run dev:firefox`   | Run in development mode (Firefox)           |
| `bun run build`         | Build Chrome MV3 to `.output/chrome-mv3`    |
| `bun run build:firefox` | Build Firefox MV2 to `.output/firefox-mv2`  |
| `bun run zip`           | Package Chrome build                        |
| `bun run zip:firefox`   | Package Firefox build and sources           |
| `bun run compile`       | Type check                                  |
| `bun run lint`          | Strict lint (oxlint, type-aware)            |
| `bun run format`        | Format sources (oxfmt)                      |
| `bun run check`         | Type check, lint and format check           |

## Layout

- `entrypoints/content/` content script entry
- `core/` site-independent code: the roll, overlay, sound and confetti (`core/animation/`), grade classification and the wheel (`core/grades/`), and grade detection (`core/detect/`)
- `sites/studentweb/` everything specific to studentweb: selectors, the scale request and the page-hiding styles
- `public/assets/grades/` grade card artwork
- `build/icon.svg` extension icon source. `build/render-icons.ts` renders it to PNG (16, 32, 48, 96, 128 px) at build time
- `wxt.config.ts` manifest settings

---

> [!IMPORTANT]
>
> - Icons are rendered during `build` and `zip` only. `bun run dev` does not create them, so the toolbar icon may be missing in development mode.
> - **Gecko ID is a placeholder:** `grade-unboxing@example.com`, looking into releasing on marketplace until then it will remain.
> - **Licensing:** Contributions are accepted under the [CLA](CLA.md). Some older code still has authors who hold copyright over their parts. The goal is to replace those parts over time, so that the whole project falls under the new CLA. The CLA states intent only. It is not legal ground, because the code is TypeScript and has heavy AI involvement.
