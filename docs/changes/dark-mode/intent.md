# Intent: dark mode

## Problem

Accountable only has a light mode, and some people prefer a dark screen.

## Proposed outcome

A dark mode with a toggle on every page, across every section.

## Constraints

- Light mode stays the default, and the app remembers the choice.
- Light mode looks exactly as it does today, apart from the toggle.
- Colors stay in one place, as tokens, with no scattered overrides.
- Text in dark mode meets the same contrast rules as spec.md.
- Charts, dialogs and messages follow the mode too.
- No new dependencies unless the plan makes the case for one.

## Decisions

These are the project owner's answers to the questions raised on this intent.

1. **Dark mode uses the brand's dark surfaces.** The page is the brand's dark background, `#04232E`, a deep shade of Midnight, and panels and cards are black, as the brand sets them. No neutral greys, so dark mode still reads as the brand and the stage colors stand out against it.
2. **Won turns Sea Mist in dark mode.** On a dark page, Midnight would nearly vanish. So in dark mode, Won is a Sea Mist (`#CDD8DB`) fill with Midnight text, and the revenue line and the won bars turn Sea Mist too. This is an agreed exception to "a stage keeps its color everywhere", for dark mode only.
3. **A dark mockup comes first.** Before the app is built, `docs/mockups/5-dark-mode.html` shows the dashboard and the pipeline in dark mode, with a screenshot of each beside it. The project owner approves it, and from then on dark mode is compared with it, as light mode is with the chosen design.

## Not in this change

- Following the device's own dark mode setting.
- A layout for phones.

## Success criteria

1. npm run check passes.
2. A new end-to-end test proves that the toggle works and is remembered after a reload.
3. Screenshots of the dashboard and the pipeline in both modes are saved in docs/changes/dark-mode/.
