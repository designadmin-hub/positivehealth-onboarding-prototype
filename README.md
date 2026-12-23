# PositiveHealth · Provider onboarding prototype

A clickable prototype of the Platform Admin screens for onboarding a healthcare provider:

1. **Provider onboarding list**: every provider in onboarding, with status, progress, overdue tasks, next step, go-live date and lead.
2. **Organisation**, step 1 of 6: identity, people, legal and tax, registration and accreditation, brand and region.
3. **Facilities**, step 2: a card for each place the provider runs.
4. **Modules**, step 3: what the provider has bought.
5. **Plan and billing**, step 4: plan and contract, invoicing, payment and commercial terms.
6. **KYC**, step 5: the documents, then the agreement and its e-signatures.
7. **Final review**, step 6: everything entered so far, the approval, and creating the provider.

It also has the **Module Catalogue** flow, under Products in the side menu: the catalogue, the Rehabilitation module and the workspace that configures it for a provider. See [Module catalogue](#module-catalogue).

Every other menu in the sidebar opens a page that says its screen is still to be designed.

### Side menu

- 11 groups and 39 menus. The menu scrolls on its own, and the open one is kept in sight.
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

## Module catalogue

A module is a product area. A capability is something it does.

| Address | Screen |
| --- | --- |
| `#/modules` | Module catalogue |
| `#/modules/rehabilitation` | Module overview |
| `#/modules/rehabilitation/configure/PRV-10048/overview` | Configuration workspace. The last part is the page: `overview`, `setup`, `features`, `capabilities`, `workflows`, `steps`, `fields`, `signoff`, `notes`, `forms`, `ownership`, `scheduling`, `billing`, `experience`, `reports`, `preview`, `review` or `history`. A note template adds its own name, for example `notes/soap-2-1`. |

### Catalogue

- All 96 modules are in `js/catalogue-modules.js`, one line each: name, what it covers, who it is built for, and its release. Every count on the page is worked out from that list.
- All modules come grouped by category, in the list's own order. A search or a sort turns them into one list, best match first. Pressing a column heading a third time brings the groups back.
- Search looks at names, descriptions, provider types, categories and capabilities. It works together with the status, provider type and category filters, and each filter shows how many modules it would leave.
- Rehabilitation is the only module with its own page. The others open a drawer with what the list says about them. A beta module opens its provider access.
- A planned module can't be assigned.

### Module overview

- Assigned, configured and published are separate. A plan that allows the module doesn't mean it is set up.
- Rehabilitation is the only module with an overview. The other entries in its menu keep their place and say they're still to be designed.
- What each dependency is for, and which are required, are sample rules.

### Configuration workspace

- The settings, their first values and their wording come from the old app’s Rehabilitation configuration. What its screens don’t show says it isn’t part of the redesign yet: the other ways to start, the IPD steps, the admin pages, and the fields of every page except Registration.
- Values come down three levels: platform template, organisation defaults, facility overrides. Each row says which level its value comes from. **Reset to inherited** removes the override.
- Three states are kept apart: what is published, the saved draft, and what changed since the last save.
- Changing provider or facility, or leaving, with unsaved changes asks whether to save, discard or cancel.
- A provider profile fills the draft after a comparison. Overrides stay unless you untick them. The provider's name and type never change.
- **Guided setup** asks eight questions. Saying there is no rehab front desk moves its work to central reception. The same answers decide who does the first four steps in **Steps and owners**, so a change in one shows in the other.
- A step opens in a drawer, and nothing changes until it is applied to the draft. Discharge and care plan sign-off are protected: only a physician does them.
- In **Pages and fields**, protected fields can’t change, and some fields can be optional but never hidden. The preview shows the draft or what is published.
- A physician always approves the care plan before sessions start. Question 6 in Guided setup says so and can’t be changed, the care plan form can’t be turned off, and only physicians can be chosen under **Sign-off and approvals**.
- **Sign-off and approvals** says who signs care plans and who approves changes. Clinical changes need the clinical approver and commercial changes need the finance head before they can be published. Routine ones don’t need anyone. Review changes works out which apply. A change of approver goes to the approver who is published now.
- **Note templates** belong to the platform, so they stay out of the provider’s draft and are saved as they change. SOAP progress note v2.1 can be edited, reordered, previewed and sent for review. The old screens don’t show the fields of the other templates, and the page says so.
- **Forms and messages** holds the letterhead, the language, nine forms and eight messages, each by SMS, WhatsApp or email.
- **Ownership** lists 68 settings with who can change them and who approves. It is for reference. Four of them are set on another page and follow the draft. The values are KD Hospitals’. Another provider shows the platform’s side.
- An approval or a template review comes back by itself a few seconds after it is sent, so the whole way can be clicked through. The waiting scenarios stay as they are.
- **Search any setting** goes to the setting itself, on whichever page it is. It also finds note templates and the settings on the Ownership page.
- A first publication lists what it turns on or chooses, and leaves out what stays off.
- Publishing happens only on Review changes. It is blocked until there is a profile, at least one discipline, at least one care setting and every required dependency. Warnings have to be ticked as reviewed.
- Publishing affects new work only. Started episodes keep their version.
- Restoring a version makes a new draft. It never changes the live version.
- Preview uses sample patients and saves nothing.
- Treatment plan and appointment figures are samples and are marked as samples.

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
| Module catalogue | All modules · One category · Filters combined · Modules in beta · Search finds nothing · Loading · Couldn’t load |
| Module overview | No provider chosen · KD Hospitals chosen · A dependency is missing · Provider without the module · Module in beta · Loading · Couldn’t load |
| Module configuration, Guided setup, Steps and owners, Pages and fields | Draft in progress · Nothing changed · Unsaved changes · Changing scope with unsaved changes · Facility with its own values · Profile that changes overrides · Platform template updated · Two people editing · Draft couldn’t be saved · Validation errors · Central reception instead of a rehab desk · A dependency is missing · Never published · Module not assigned · Module taken away · Module in beta · Read-only · Loading · Couldn’t load |
| Sign-off and approvals | Draft in progress · Someone else signs the care plan · Facility with its own values · Never published · Read-only |
| Note templates, One note template | Version 2.1 is a draft · Version 2.1 is in review · Version 2.1 is published · Read-only |
| Forms and messages | Draft in progress · Forms and messages changed · Facility with its own values · Never published · Read-only |
| Ownership | Every setting · Only what the hospital changed · Search finds nothing |
| Preview | Preview the draft · Nothing changed |
| Review changes | A warning to review · Central reception instead of a rehab desk · Ready, no approval needed · Blocked · Blocked by a dependency · Nothing to review · Ready to send for approval · Waiting for approval · Approved · Can’t publish · Confirm publishing · Publishing failed · Published · Scheduled |
| Publish history | Four versions · Comparing two versions · Restoring a version · Never published |

Finer controls:

- **List:** signed-in role (super admin or read-only viewer), and whether "Create provider" succeeds or fails.
- **Organisation step:** web address state (available, unchecked, taken, check fails, reserved, invalid, empty).
- **KYC step:** what happens to an uploaded document (verified, doesn’t match, fails), and where the agreement is.
- **Final review:** who is signed in (onboarding or the reviewer), and whether "Create provider" succeeds or fails.
- **Every step:** autosave that works, gets stuck or fails. Switching back to **Works** saves the waiting changes. A submitted step has nothing to save, so the control is hidden there.
- **Module catalogue screens:** who is signed in, whether saving and publishing work, and on Review changes where the approval is.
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
- `css/app.css`: the shared styles and animations, and the onboarding screens.
- `js/data.js`: sample providers and cities.
- `js/store.js`: state, routing and scenarios.
- `js/steps.js`: what every step shares (title, stepper, sections, bottom bar, drawers and fields).
- `js/components.js`: shared bits (icons, count-up, segmented control, switch).
- `js/list.js`: the onboarding list.
- `js/org-template.js`: the Organisation step markup, written as a Vue template.
- `js/org.js`: the Organisation step logic.
- `js/facilities.js`, `js/modules.js`, `js/plan.js`, `js/kyc.js`: steps 2 to 5, each with its markup, logic and scenarios.
- `js/review.js`: step 6, Final review. Each step describes itself to it with `recap`.
- `js/catalogue.js`: the Module Catalogue flow: its data, the catalogue and the module overview.
- `js/module-config-data.js`: every setting of the Rehabilitation configuration, with its wording and first value.
- `js/module-config-forms-data.js`: sign-off, note templates, forms and messages, and who owns each setting.
- `js/module-config.js`: the configuration workspace: values, drafts, approvals, checks and scenarios.
- `js/module-config-parts.js`: guided setup, features, patient entry, steps, pages and fields, and the search across settings.
- `js/module-config-forms.js`: the four pages under Forms and approvals.
- `js/module-config-pages.js`: the other pages of that workspace, and the workspace itself.
- `css/catalogue.css`: styles for the Module Catalogue flow.
- `js/controls.js`: the prototype controls panel.
- `js/app.js`: the shell (sidebar and its menus, header, modal, toasts).

A new flow registers itself with `PH.defineFlow` (see the end of `js/catalogue.js`): its menu, address, screens, scenarios and controls. The shell, routing and controls panel pick it up from there.
