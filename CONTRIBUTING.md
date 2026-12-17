# Contributing

This guide covers commands, code conventions and commit rules. AI coding agents also read [AGENTS.md](AGENTS.md) for their rules.

## Project

Browser extension (WXT, Chrome MV3 and Firefox MV2). It hides grades on `https://fsweb.no/studentweb/resultater.jsf` and replaces each grade with a case-opening animation. Full description: `README.md`.

## Commands

Run these from the repository root. Use `bun`, not `npm`.

| Task                           | Command                 |
| ------------------------------ | ----------------------- |
| Verify before you commit       | `bun run check`         |
| Type check only                | `bun run compile`       |
| Lint only (strict, type-aware) | `bun run lint`          |
| Run unit tests                 | `bun run test`          |
| Format (writes files)          | `bun run format`        |
| Build Chrome                   | `bun run build`         |
| Build Firefox                  | `bun run build:firefox` |

`bun run check` must pass before any commit. It runs `tsrs --noEmit`, `oxlint --type-aware --deny-warnings .`, `oxfmt --check .` and the unit tests.

Unit tests use `bun:test` and sit next to the code as `*.test.ts`. They cover the studentweb grade vocabulary in `sites/studentweb/grade-vocabulary.ts` and the artwork paths in `sites/studentweb/artwork.ts`, the page-class restore rule in `core/detect/page-classes.ts`, the scale decision and fallback in `core/grades/wheel.ts`, the card sequencing in `core/animation/sequence.ts`, the scale-label parsing and request parameters in `sites/studentweb/scale-request.ts`, and the icon build and icon geometry in `build/render-icons.ts`. They do not cover the rest of the DOM code (the content script, the grade detection and the overlay). The `bun:test` types are declared in `types/bun-test.d.ts`, which oxlint ignores. Tests do not prove that the animation or grade detection works on the live page, which still needs manual use in the browser.

## Tests

- Every bug fix adds a regression test. The test must fail on the old code and pass on the fix. Check this before you commit.
- Put decision logic in pure functions, such as `wheelFromScaleLabels`, so that tests can run it without the DOM or the network.
- Each grade scale path needs a test: A-F (letters), Pass/Fail (Norwegian and English), and the fallback when the scale cannot be loaded or has no known label.
- Do not weaken or delete a test to get `bun run check` to pass.

## Layout

- `entrypoints/content/index.ts`: content script entry. It picks the site and imports the stylesheets.
- `core/`: site-independent code. Do not add site selectors here.
  - `core/animation/`: the roll and overlay (`case-overlay.ts`, `roll-animation.ts`), the overlay template (`templates/overlay.html`) and styles (`styles/overlay.css`, `styles/reel.css`, `styles/confetti.css`), card sequencing (`sequence.ts`), case sound effects (`sound-effects.ts`) and confetti (`confetti.ts`).
  - `core/grades/`: the generic card model and the `GradeVocabulary` interface (`card-model.ts`) and the wheel decision (`wheel.ts`).
  - `core/detect/`: finds grade spans through a site's selector and replaces them with the open button (`observe-grades.ts`, `page-classes.ts`, `styles/open-button.css`).
  - `core/site.ts`: the `GradeSite` interface that each site implements.
- `sites/<name>/`: everything specific to one site. `sites/studentweb/` has the selectors and site wiring (`index.ts`), the grade vocabulary (`grade-vocabulary.ts`), the artwork paths (`artwork.ts`), the scale request (`scale-request.ts`) and the page-hiding styles (`styles/page.css`). A new site, such as Inspera, gets its own folder here.
- `types/`: type declarations (`bun-test.d.ts`, `raw.d.ts` for `?raw` imports of HTML and CSS).
- `public/assets/grades/`: grade card artwork (SVG). `build/icon.svg`: extension icon source. The build renders it to `icon/<size>.png` (16, 32, 48, 96, 128) in the output folder. Do not add PNG icons to `public/icon/`.
- `build/`: build-time helpers (icon rendering and its tests).
- `wxt.config.ts`: manifest settings.

Do not edit these. They are generated or installed:

- `node_modules/`, `.wxt/`, `.output/`
- `bun.lock` (change it only through `bun add` or `bun remove`)

## Code conventions

The linter enforces most rules. Run `bun run lint:fix` for auto-fixable findings, then fix the rest by hand. Limits that contributors hit most:

- At most 200 lines per file (`eslint/max-lines`).
- At most 60 lines per function. Complexity at most 8. Nesting depth at most 3. At most 3 parameters.
- No `++` or `--`. No nested ternaries. No `TODO` or `FIXME` comments (`no-warning-comments`).
- Use `interface`, not `type`, for object shapes (`consistent-type-definitions`).
- Add no code comments. The project removed them on purpose (commit `9bc507d`). This rule comes from the git history, not from a written rule.
- Prefer named exports. Default exports are allowed only in `entrypoints/` and config files.
- Format is `oxfmt`: single quotes, 100-column print width.

## Commits and hooks

- Use Conventional Commits, for example `fix: ...`, `feat: ...`, `refactor: ...`, `docs: ...`, `style: ...`, `perf: ...`, `chore(release): ...`. `commitlint` checks this on commit.
- Hooks (`.husky/`):
  - `pre-commit`: runs `lint-staged` (format) and `bun run lint`.
  - `commit-msg`: runs `commitlint`.
  - `pre-push`: runs `bun run lint`.
- Keep one logical change per commit.

## Known constraints

- Extension icons are rendered only in `bun run build` and `bun run zip` (the `build:done` hook in `wxt.config.ts`). `bun run dev` does not create them.
- `wxt.config.ts` has a placeholder Gecko ID (`grade-unboxing@example.com`). Replace it before signing for addons.mozilla.org.
- The version appears in `package.json` and in the zip names in `README.md` (`grade-unboxing-<version>-chrome.zip`). A version bump must update both.
- `.output/` holds old build zips. Remove them only when you no longer need them.
