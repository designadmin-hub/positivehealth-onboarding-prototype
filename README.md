# PositiveHealth · Provider onboarding prototype

A clickable prototype of the Platform Admin screens for onboarding a healthcare provider:

1. **Provider onboarding list**: every provider in onboarding, with status, progress, overdue tasks, next step, go-live date and lead.
2. **Organisation**, step 1 of 6: identity, people, legal and tax, registration and accreditation, brand and region.
3. **Facilities**, step 2: a card for each place the provider runs.
4. **Modules**, step 3: what the provider has bought.
5. **Plan and billing**, step 4: plan and contract, invoicing, payment and commercial terms.
6. **KYC**, step 5: the documents, then the agreement and its e-signatures.
7. **Final review**, step 6: everything entered so far, the approval, and creating the provider.

Every other menu in the sidebar opens a page that says its screen is still to be designed.

### Side menu

- Ten groups and 39 menus. The menu scrolls on its own, and the open one is kept in sight.
- **Search** filters by menu or group name. Press Ctrl K (⌘K on a Mac) from anywhere, Enter to open the first match, the arrow keys to move through the list, and Esc to clear.
- **Collapse** leaves a narrow strip of icons. Hover or tab to an icon to see its name. The choice is remembered on this device.
- On phones the menu opens from the Menu button, with search at the top.

**Open it:** https://designadmin-hub.github.io/positivehealth-onboarding-prototype/

All data is made up. "Today" is Wednesday 2 December 2026.

## How the steps work

- Steps open in any order from the stepper, and Back and Continue move between them. Each one keeps its answers while you stay on the same provider.
- Later steps read from earlier ones: facilities use the PAN and GSTIN, modules list the facilities, the plan counts them, and the agreement fills itself in from the plan.
- A provider in the list opens at the step named under Next step.

### Organisation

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

### Facilities

- One container holds a card per facility, up to 25. Facilities are added and changed in a drawer on the right, with **Save and add another**. The first starts with the city, registration and accreditation from the Organisation step.
- A card with something missing says what, and **Fill in** opens it.
- City is a search. GST is registered state by state, so a facility in another state asks for its own GSTIN.
- Two facilities can't share a name or a registration number. Removing one can be undone.

### Modules

- Two modules are live: Rehabilitation and Patient Engagement. Each has a switch, and **Configure** opens a drawer for its features and facilities.
- The 50 names under Coming soon are placeholders.

### Plan and billing

- Every choice starts with the usual answer picked: Professional, billed yearly for one year from the first of next month, with 100 users, paid by bank transfer within 30 days (`usual` in `js/plan.js`).
- Prices, the end date and the first invoice are worked out as you go (`PH.planCalc` in `js/plan.js`).
- Yearly billing takes 10% off the plan price. A discount comes off the recurring charges only. GST is 18%. Users and facilities over the plan's limits are added every month.
- Enterprise is always a custom contract.

### KYC

- The document list follows the Organisation step: a trust or a provider without GST is asked for different papers.
- Each document can be uploaded (PDF, JPG or PNG, up to 5 MB) or requested from the primary contact. Files stay in the browser.
- The agreement goes out for e-sign, comes back signed, then is countersigned. It can also be declined or expire. Nothing is really sent.

### Final review

- **Approval** tracks three stages: submitted, approved, provider created. It holds the go-live date, the reviewer and an optional note.
- **Details** has a card for each step, plus one for the workspace that gets set up. The eye opens everything in that step in a drawer, and Next moves to the following one. The pencil goes to the step.
- Submit stops at the first unfinished step, or at a go-live date before the contract starts or before the review can finish (three working days).
- Submitting locks all five steps. Withdrawing, reopening a step or a request for changes unlocks them.
- The reviewer approves, or ticks the steps that need changes and says what. Each request is ticked off as fixed before submitting again.
- Creating the provider can't be undone. It takes the provider off the onboarding list.
- The page reads the other steps as they are now. One that was never opened counts as it would open for that provider.

## Prototype controls

Click **Prototype controls** in the header, or press **P**, to open the panel. Pick a **Screen** and a **Scenario** from the two dropdowns; the screen changes live. The button beside Scenario restarts it.

| Screen | Scenarios |
| --- | --- |
| Onboarding list | Mixed progress · All on track · Loading · Couldn't load · No providers yet · Search finds nothing |
| Organisation step (KD Hospitals, or a new provider) | In progress · Just started · First section filled · All fields correct (every section open) · All sections complete · Validation errors · Submitted (read-only) |
| Facilities step | In progress · Just started · Facility in another state · All fields correct · All facilities complete · Validation errors · Submitted (read-only) |
| Modules step | Two modules selected · Nothing selected yet · Coming soon list open · Search finds nothing · Loading · Couldn’t load · Validation errors · Submitted (read-only) |
| Plan and billing step | In progress · Just started · More than the plan includes · Enterprise, custom contract · All fields correct · All sections complete · Validation errors · Submitted (read-only) |
| KYC step | In progress · Just started · Document sent back · Documents verified · Waiting for signature · Ready to countersign · Signing declined · Signing link expired · Plan not finished · All complete · Submitted (read-only) |
| Final review | Steps still to finish · Ready to submit · Waiting for the reviewer · What the reviewer sees · Changes requested · Approved · Provider created |

Finer controls:

- **List:** signed-in role (super admin or read-only viewer), and whether "Create provider" succeeds or fails.
- **Organisation step:** web address state (available, unchecked, taken, check fails, reserved, invalid, empty).
- **KYC step:** what happens to an uploaded document (verified, doesn’t match, fails), and where the agreement is.
- **Final review:** who is signed in (onboarding or the reviewer), and whether "Create provider" succeeds or fails.
- **Every step:** autosave that works, gets stuck or fails. Switching back to **Works** saves the waiting changes. A submitted step has nothing to save, so the control is hidden there.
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
- `js/data.js`: sample providers and cities.
- `js/store.js`: state, routing and scenarios.
- `js/steps.js`: what every step shares (title, stepper, sections, bottom bar, drawers and fields).
- `js/components.js`: shared bits (icons, count-up, segmented control, switch).
- `js/list.js`: the onboarding list.
- `js/org-template.js`: the Organisation step markup, written as a Vue template.
- `js/org.js`: the Organisation step logic.
- `js/facilities.js`, `js/modules.js`, `js/plan.js`, `js/kyc.js`: steps 2 to 5, each with its markup, logic and scenarios.
- `js/review.js`: step 6, Final review. Each step describes itself to it with `recap`.
- `js/controls.js`: the prototype controls panel.
- `js/app.js`: the shell (sidebar and its menus, header, modal, toasts).
