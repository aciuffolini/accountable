# Plan: dark mode

How dark mode gets built, as `intent.md` asks and as `docs/spec.md` now describes it: requirements L1 to L6, decision 8, [Color tokens](../../spec.md#color-tokens), and the Modes and Saving the mode notes under Frontend.

The approach: every color becomes a token in `styles.css`, with its dark value in one `[data-theme="dark"]` block. A small script in `index.html` sets that attribute before the page draws, and a toggle in the top bar flips it and saves it in `localStorage`. Components only use tokens, so none of them knows which mode is on. Charts already take their colors from CSS variables, so they change with the mode without being drawn again.

No new dependencies. lucide-react already has the moon and sun icons. Sonner, Recharts and Radix take their colors from our CSS, and Playwright and Vitest already do everything the tests need.

## Files that change

**New**

| File | What it holds |
|---|---|
| `docs/mockups/5-dark-mode.html` | The chosen design in dark mode: the dashboard and the pipeline. It's a copy of `4-chosen-design.html` with the dark tokens laid over `shared.css`, so mockups 1 to 4 don't change. |
| `docs/mockups/5-dark-mode-dashboard.png`, `5-dark-mode-pipeline.png` | Its screenshots at 1440 by 900 |
| `frontend/src/lib/mode.ts` | Reads, saves and applies the mode: `readSavedMode`, `saveMode`, `applyMode`. Storage errors are caught here and nowhere else. |
| `frontend/src/lib/mode.test.ts` | Unit tests for it |
| `frontend/src/components/ModeToggle.tsx` | The toggle button: moon or sun, named "Dark mode", pressed while dark mode is on |
| `frontend/src/components/ModeToggle.test.tsx` | Unit tests for it |
| `frontend/src/theme.test.ts` | Reads `styles.css`: the contrast check for both modes, and the check that no colors appear outside it |
| `e2e/modes.spec.ts` | The end-to-end tests for L1 to L6 |
| `docs/changes/dark-mode/baseline/` | Light-mode screenshots taken before anything changes, for the pixel comparison |
| `docs/changes/dark-mode/dashboard-light.png`, `dashboard-dark.png`, `pipeline-light.png`, `pipeline-dark.png` | The screenshots success criterion 3 asks for |

**Changed**

| File | What changes |
|---|---|
| `frontend/index.html` | An inline script in `<head>` that reads `accountable-mode` and sets `data-theme="dark"` on `<html>` before anything draws. It's wrapped in try/catch, so blocked storage means light mode. |
| `frontend/src/styles.css` | Every color becomes a token. New tokens: `midnight` and `white` (fixed, for text on brand fills), `won` and `on-won`, `edge`, `overlay`, four shadow tokens (dialog, picker, lifted card, tooltip), and Sonner's message colors. `bar-soft` becomes `current-month-bar`. Then the `[data-theme="dark"]` block holding every dark value and `color-scheme: dark`. In dark mode each shadow token becomes `0 0 0 1px var(--color-edge)`, which is the spec's outline for floating layers, with no extra rule. Light values stay byte for byte as they are. |
| `frontend/src/components/Shell.tsx` | Adds `ModeToggle` after the date. The current-section pill gets explicit Midnight text, since it inherits ink today. Sonner's `Toaster` takes its colors from the tokens. |
| `frontend/src/components/Shell.test.tsx` | Checks that the toggle is in the top bar |
| `frontend/src/components/Chip.tsx` | The `midnight` tone becomes `won` (`bg-won text-on-won`). Brand-fill tones use `text-midnight`, and white text uses the `white` token. |
| `frontend/src/components/FormDialog.tsx`, `ConfirmDelete.tsx` | `bg-ink/40` becomes the overlay token, and the hand-written shadows become the dialog shadow token. In dark mode, `bg-ink/40` would be a light Sea Mist wash. |
| `frontend/src/components/RecordPicker.tsx` | The picker shadow token |
| `frontend/src/components/ConnectionMessage.tsx` | The `white` token |
| `frontend/src/crm/charts/stageColors.ts` | Won uses `won` and `on-won`. Light fills use `midnight` text, and Negotiation and Lost use the `white` token in place of `#ffffff`. |
| `frontend/src/crm/charts/RevenueChart.tsx` | Line, cursor and dot in `won`, with the dot's ring in `panel` in place of `#fff`. Month labels on the fill in `midnight`, and the money axis in `ink`. |
| `frontend/src/crm/charts/DealsWonChart.tsx` | Bars in `won`, the current month in `current-month-bar` |
| `frontend/src/crm/charts/SalesFunnel.tsx`, `PipelineBand.tsx` | Stage labels from `stageColors`. Leader line and pill from tokens. |
| `frontend/src/crm/charts/ChartTooltip.tsx` | The tooltip shadow token |
| `frontend/src/crm/board/Column.tsx` | Header colors from `stageColors`, rather than a second copy of them. The drop slot moves from `bg-sea-mist/50` to a token that works in both modes. |
| `frontend/src/crm/board/DealCard.tsx` | The lifted-card shadow token |
| `frontend/src/crm/Timeline.tsx` | Type icons use `midnight` and `white` text on their fills |
| `frontend/src/crm/pages/Dashboard.tsx` | Scrollbar color from a token |
| `docs/spec.md` | The color scan in the Testing section, and any token values the mockup changes |
| `docs/STATUS.md` | Dark mode is done, and how to switch it |

`package.json` and the lock files don't change. The file list in phase 2 comes from searching for colors. The new scan in `theme.test.ts` then makes sure nothing was missed.

## Order of work

Each phase ends with `npm run check:quick` passing and a commit. Phases 1 and 2 add no dark mode, so a stop at either leaves the app exactly as it is.

### Phase 0: baseline

1. On the branch as it is now, start the app on a fresh sample database and save light-mode screenshots at 1440 by 900, with reduced motion so the revenue line doesn't draw in. Cover the dashboard, the pipeline, each table, one page of each record type, an open deal form with its organization picker open, a delete dialog, a chart tooltip and a message after a save. They go in `docs/changes/dark-mode/baseline/`.

### Phase 1: decisions and the mockup

1. Two points were settled with the project owner while planning: intent decision 1 now says black panels on `#04232E`, as the brand and spec do, and L1 no longer promises to keep an open dialog, because a modal dialog blocks the top bar.
2. Build `docs/mockups/5-dark-mode.html` from `4-chosen-design.html` with the spec's dark tokens, and save its two screenshots.
3. **Gate:** the project owner approves the mockup. Any token values that change go back into the spec's token table before phase 2.

### Phase 2: tokens only, light mode unchanged

1. Add the new tokens to `@theme` with their light values, set to what each component uses today. That means the exact shadow strings, the 40% Midnight overlay, and Sonner's own light colors (copied from Sonner 2's stylesheet in `node_modules`, because today's messages use them, not ours).
2. Change every component in the table above to use only tokens. Text on a brand fill uses `midnight` or `white`, never `ink`, including where it's only inherited today.
3. Write `theme.test.ts`: the contrast check, at this point for light mode only, and the scan for colors outside `styles.css`.
4. Compare light mode with the phase 0 baseline, pixel by pixel. Nothing may differ.

### Phase 3: dark values and the toggle

1. Add the `[data-theme="dark"]` block with every dark value and `color-scheme: dark`. Leave `color-scheme` unset in light mode, as it is today.
2. Write `lib/mode.ts`, the script in `index.html` and `ModeToggle`, and add the toggle to the shell. The toggle keeps its own state, starting from the attribute on `<html>`. Nothing else in the app needs to know the mode.
3. Turn on the dark half of the contrast check, and add the unit tests for the mode and the toggle.

### Phase 4: every screen in dark mode

1. Go through every screen in dark mode in a real browser at 1440 by 900 and 1280 by 720, and compare the dashboard and the pipeline with the mockup. That covers the five sections, each record page, the "no longer exists" pages, the connection-lost message, each dialog and picker, chart tooltips, messages, the board during a drag, a late card and an empty database. Fix what's found in the tokens, not in components.
2. Write `e2e/modes.spec.ts`.

### Phase 5: finish

1. Save the four success-criterion screenshots in `docs/changes/dark-mode/`.
2. Repeat the pixel comparison in light mode. Only the toggle may differ.
3. Bring the spec into line with what was built. Update `docs/STATUS.md`.
4. Run `npm run check` until it passes. Then use the app by hand in both modes as the spec's "By hand" section asks, with no console errors, and hand it to the project owner.
5. At Deploy, after the review fixes and before the merge, follow `docs/IMPROVE.md`.

## Risks

| Risk | What it would do | What stops it |
|---|---|---|
| Text on a brand fill is written as `ink`, or inherits it | In dark mode, ink is Sea Mist, so the current-section pill, the Sea Green button and the New, Qualified and Proposal labels would be Sea Mist on a bright fill, about 1.3:1 | Phase 2 gives all such text a fixed `midnight` or `white`. The end-to-end contrast sweep catches any that inherit. |
| Light mode drifts | Breaks the constraint that light mode looks exactly as before | Phase 2 changes only where colors come from, before any dark value exists, and is checked pixel by pixel against the baseline. Phase 5 checks again. |
| Sonner's messages don't use our colors | Moving them to tokens could change their light look, which is Sonner's near-black text and grey border, not Midnight | The light message tokens copy Sonner's own values. Its CSS variable names are checked in the installed version, not from memory. |
| A flash of light mode on load | Dark users see a white flash on every refresh | The script in `index.html` runs before the stylesheet and the app. An end-to-end test holds back the app's own script and checks the page is already dark. |
| `localStorage` is blocked or throws | A console error, which fails Q2 and every end-to-end test, or a broken toggle | Every access goes through try/catch, in `mode.ts` and in the inline script, with unit tests for each failure. |
| A chart keeps an old color after switching | A color worked out in JavaScript once wouldn't follow the CSS | Charts only pass `var(--color-…)` strings, never resolved values. The scan forbids color literals, and an end-to-end test reads a chart's colors after switching, with no reload. |
| Dark surfaces are too close together | Black panels on `#04232E` are 1.29:1, and the Edge outlines go against the brand's "no outline" | The mockup gate in phase 1 is where the project owner judges it. Values live only in tokens, so a change is one line each. |
| An extra button in the top bar breaks tests, or the layout at 1280px | Existing unit or end-to-end tests that count header controls fail, or the bar wraps | `check:quick` after each phase, and the phase 4 visit at 1280 by 720 |
| The contrast sweep is brittle | A test that fails on harmless changes | It checks results rather than how they're made: HTML text against the first ancestor that has a background. SVG chart text and the agreed exceptions (decision 2) are handled by the token check instead. |

## Proof

Success criterion 1 is `npm run check` passing. Criterion 2 is the reload test in `e2e/modes.spec.ts`. Criterion 3 is the four screenshots in phase 5.

**Unit tests (Vitest)**

`frontend/src/lib/mode.test.ts`
- With nothing saved, the mode is light
- A saved `dark` reads as dark, and an unknown value reads as light
- Storage that throws on read gives light, and on write still applies the mode, with no error either way
- Applying dark sets `data-theme="dark"` on `<html>`, and applying light removes it

`frontend/src/components/ModeToggle.test.tsx`
- Shows a toggle button named "Dark mode", not pressed, with the moon, in light mode
- Clicking it presses it, shows the sun, applies dark and saves it. Clicking again goes back to light and saves that.
- Starts pressed when the page is already dark
- Works from the keyboard with Space and Enter

`frontend/src/components/Shell.test.tsx`
- The top bar holds the toggle after today's date

`frontend/src/theme.test.ts`
- Every token has a light value, and every token in the dark block exists in light
- Every text pair in the spec's token table meets its ratio in both modes: ink and muted ink on Panel and Page, the Sea Green and Marigold text shades, ink and muted ink on the Late tint, the Won pair, Midnight on Sea Green, Marigold and Coral, and white on both small-chip shades all reach 4.5:1. White on Cerulean and Raspberry reaches the agreed 3.6:1. The focus ring reaches 3:1 on Panel and Page.
- No file in `frontend/src` outside `styles.css` and the tests holds a color value (hex, `rgb()`, `hsl()`) or a Tailwind `dark:` variant

The existing chart, board, page and component tests must still pass unchanged, apart from renaming the chip tone.

**End-to-end tests (Playwright), `e2e/modes.spec.ts`**

- **Light by default:** a new browser opens in light mode, even with the device set to dark through `emulateMedia({ colorScheme: "dark" })`. The page background is `#F0F4F5` and the toggle isn't pressed (L2, L6).
- **The toggle works:** clicking it turns the page `#04232E` and the panels black, and clicking again turns them back, with no reload. The search text and scroll position on Deals survive both switches (L1).
- **Remembered:** after switching to dark, a reload opens in dark, and so does a new tab in the same browser. After switching back, a reload opens in light (L2, success criterion 2).
- **No flash:** with the app's own script held back by `page.route`, a reload in dark mode already shows the dark page background (L2).
- **Every screen follows:** in dark mode, each of the five sections, a record page of each type, a "no longer exists" page, the deal form with its picker open, a delete dialog and a message after a save all show dark surfaces and the toggle where it should be. On each one, all HTML text passes the contrast sweep (L3, L5).
- **Charts follow without a reload:** after switching, the revenue line and the won bars are Sea Mist and the Won column header is Sea Mist with Midnight text. Switching back makes them Midnight again (L3, decision 8).
- **Keyboard:** the toggle can be reached with Tab, shows the focus ring, and Space switches the mode (Q3).

Every one of these also passes the existing checks in `e2e/fixtures.ts`: no console errors and no requests leaving the computer.

**Other proof**

- The phase 2 and phase 5 pixel comparisons against the phase 0 baseline, which show light mode is unchanged apart from the toggle (L4)
- The mockup approved in phase 1, and the dashboard and pipeline in dark mode matched against it
- The by-hand pass in both modes at both window sizes, and the project owner's own use
