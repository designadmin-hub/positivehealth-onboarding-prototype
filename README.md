# PositiveHealth · Provider onboarding prototype

A clickable prototype of two Platform Admin screens:

1. **Provider onboarding list**: every provider in onboarding, with status, progress, overdue tasks, next step, go-live date and lead.
2. **Organisation step**: step 1 of 6 in onboarding a provider (identity, people, legal and tax, registration and accreditation, brand and region).

Every other menu in the sidebar opens a page that says its screen is still to be designed.

**Open it:** https://designadmin-hub.github.io/positivehealth-onboarding-prototype/

All data is made up. "Today" is Wednesday 2 December 2026.

## How the Organisation step works

- The five sections are an accordion: one is open at a time, the rest collapse to a status and, once complete, a one-line summary.
- Each section ends with **Save and continue**. It checks the section, shows what needs fixing next to each field, and opens the next section that still needs work. Brand and region is the last section and optional: its button just says **Save**, and it can be skipped.
- People are added and changed in a drawer on the right, with **Save and add another** for adding several in a row. Each person shows as a card, with edit, remove (and undo) and make primary.
- Accreditation starts as fields: the registration number, a checkbox each for NABH and JCI, then one row per certificate. Once saved it is a single box with one Edit button.
- Every section sits on the same three-column grid (two on tablets, one on phones). A field fills one column, 360px at most on a large screen, and rows can end early. The grid classes are under "Page grid" in `css/app.css`.
- Changes save by themselves. If a save fails or hangs, a strip above the bottom bar says so, sections and drafts can’t be saved, and Continue waits.
- The header slides away on the way down and back in on the way up.
- Help text sits behind an info icon next to the label it explains (`<info-tip>` in `js/components.js`). It opens on hover, keyboard focus or a tap, and Esc closes it. Errors and live status stay on the page.
- PAN is entered in three boxes (5 letters, 4 digits, 1 letter), the CIN in six, and a GST application number (ARN) in five. Typing moves on to the next box. Each number's boxes fit in one column, and the whole number shows in the next one, with Copy above it once it is complete. Pasting a whole PAN, GSTIN, ARN or CIN into any box fills them all. The GSTIN is built from parts: the state code follows the registered address, and the PAN part is filled in from the PAN above.
- The brand colour has six presets that pass contrast, a colour picker and a hex field. A colour you pick gets its own tile, so it stays available after you try another. A colour that fails gets a darker shade that passes, in one click. **Hide preview** folds the live preview away.

## Prototype controls

Click **Prototype controls** in the header, or press **P**, to open the panel. Pick a **Screen** and a **Scenario** from the two dropdowns; the screen changes live. The button beside Scenario restarts it.

| Screen | Scenarios |
| --- | --- |
| Onboarding list | Mixed progress · All on track · Loading · Couldn't load · No providers yet · Search finds nothing |
| Organisation step (KD Hospitals, or a new provider) | In progress · Just started · First section filled · All fields correct (every section open) · All sections complete · Validation errors · Submitted (read-only) |

Finer controls:

- **List:** signed-in role (super admin or read-only viewer), and whether "Create provider" succeeds or fails.
- **Organisation step:**
  - Web address state (available, unchecked, taken, check fails, reserved, invalid, empty).
  - Autosave that works, gets stuck or fails. Switching back to **Works** saves the waiting changes. A submitted step has nothing to save, so the control is hidden there.
- **Everywhere:** slow network and reduce motion.

**Copy link to this state** copies a URL that opens the same screen and scenario, for example `#/onboarding/PRV-10048/organisation?s=errors`.

## Run it locally

There's no build step. Serve the folder with any static server and open `index.html`, for example:

```
npx serve .
```

Vue 3 and the fonts load from a CDN, so you need an internet connection.

## Files

- `index.html`: entry point.
- `css/app.css`: all styles and animations.
- `js/data.js`: sample providers.
- `js/store.js`: state, routing and scenarios.
- `js/components.js`: shared bits (icons, count-up, segmented control, switch).
- `js/list.js`: the onboarding list.
- `js/org-template.js`: the Organisation step markup, written as a Vue template.
- `js/org.js`: the Organisation step logic.
- `js/controls.js`: the prototype controls panel.
- `js/app.js`: the shell (sidebar, header, modal, toasts).
