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

**Module Entitlements**, also under Products, shows which provider has which module. See [Module entitlements](#module-entitlements).

**Masters and Terminology**, also under Products, has the shared code lists and the release each one is on. See [Masters and terminology](#masters-and-terminology).

**Apps and Channels**, also under Products, shows the patient and clinician apps each provider uses. See [Apps and channels](#apps-and-channels).

**Clinical Content Library**, also under Products, has the master assessment forms, goal sets and care plan templates, the licence register and the clinical alert lists. See [Clinical content library](#clinical-content-library).

**Trials**, under Commercial and Support, has the trial plan and the hospitals that are on one. See [Trials](#trials).

**Orders and Quotes**, also under Commercial and Support, has online checkouts and sales quotes in one list, and the drawer that writes a quote. See [Orders and quotes](#orders-and-quotes).

**Subscriptions**, also under Commercial and Support, shows what each provider pays PositiveHealth, and the plan catalogue. See [Subscriptions](#subscriptions).

**Platform Billing**, under Commercial and Support, shows what the hospitals pay PositiveHealth: what needs attention, the figures and the invoices. See [Platform billing](#platform-billing).

**Platform Users and Roles**, under Identity and Security, has the people who work on the platform, and what each role may see and change. See [Platform users and roles](#platform-users-and-roles).

**Platform Settings**, under Settings, shows what has to be in place to sell online. See [Platform settings](#platform-settings).

**Hospital Administrators**, under Healthcare Providers, shows the two people who run each provider's account, and how far the invitations of the newest one are. See [Hospital administrators](#hospital-administrators).

**Domains and Deployments**, under Healthcare Providers, shows the web address and hosting each provider uses. See [Domains and deployments](#domains-and-deployments).

**Providers**, under Healthcare Providers, lists every hospital and clinic on the platform, with what each one needs from us. See [Providers](#providers).

**Support Access**, under Commercial and Support, shows who asked to look into a provider’s workspace, for how long, and where each request is. See [Support access](#support-access).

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

## Approvals

One page, at `#/approvals`, under **Overview**, with three groups in one layout: **Needs your approval**, **Raised by you** and **History**. It carries the content of the old app’s screen and nothing else.

- **Approve** and **Reject** move the request to the top of History, marked with the signed-in person’s name. The counts and the number beside Approvals in the side menu follow. **Undo** in the message puts it back.
- **Open** shows the same request in a drawer, with Reject and Approve at the bottom.
- **Remind** says the reminder was sent, and the button then reads **Reminded**.
- The old recording doesn’t show what these buttons or the info icon lead to, so each does only what its name says.
- What you decide stays until you restart the scenario or reset the prototype. The other menus keep their own data, so approving SR-2317 here doesn’t change Support Access.

## Module catalogue

These screens carry the content of the old app’s screens and nothing else. What the old screens don’t show says it isn’t part of the redesign yet.

| Address | Screen |
| --- | --- |
| `#/modules` | Module Catalogue |
| `#/modules/rehabilitation` | Module overview |
| `#/modules/rehabilitation/disciplines` | Configure this module. The last part is the page: `disciplines`, `channels`, `lifecycle`, `therapy-rules`, `reports` or `screens`. |
| `#/modules/rehabilitation/workflows` | One page of the module’s menu. The last part is the page: `features`, `assignments`, `providers-configure`, `template`, `library`, `measures`, `soap`, `equipment`, `front-desk`, `how`, `workflows`, `fields`, `rules`, `roles`, `dependencies`, `preview`, `versions`, `feature-catalogue`, `release`, `role-menus`, `usage` or `releases`. |
| `#/modules/rehabilitation/configure/PRV-10047/overview` | Module configuration for KD Hospitals. The last part is the page: `overview`, `features`, `capabilities`, `settings`, `workflows`, `steps`, `fields`, `signoff`, `notes`, `forms`, `ownership`, `scheduling`, `billing`, `rates`, `billrules`, `experience`, `reports`, `preview`, `screens`, `history`, `structure` or `review`. A note template adds its own name, for example `notes/soap-2-1`. |

### Catalogue

- All 96 modules are in `js/catalogue-modules.js`, one line each: name, what it covers, who it is built for, and its release. Every count on the page is worked out from that list.
- All modules come grouped by category, in the list's own order. A search or a sort turns them into one list, best match first. Pressing a column heading a third time brings the groups back.
- Search looks at names, descriptions, provider types, categories and capabilities. It works together with the status, provider type and category filters, and each filter shows how many modules it would leave.
- **Open module** opens Rehabilitation’s own page. For the other modules it opens a drawer with what the list says about them.

### Module overview

- Rehabilitation is the only module with an overview. Every entry of its menu opens a page.
- The name of every page sits in a tinted band across the top (`.hb`), with its tags or tools at the right end. Section headings come below it, and group headings below those. The configuration workspace, the catalogue and Plans and Pricing use the same tint. The band, the card and the line beside the menu share one border colour (`--edge`).
- The menu, the page and its tables scroll together with the window, and nothing inside the card scrolls on its own. There is always a little room between the purple header and what passes under it. In the configuration workspace, the Provider and Facility bar and the save bar stay in sight.
- **Plan availability** shows the three plans with their prices, and how many of each plan’s modules Rehabilitation takes. The prices come from `js/pricing.js`.
- **Main capabilities** has four groups: clinical disciplines, clinical management, care delivery settings, and commercial and patient experience. All four use the same tiles, and none of them opens anything. Only the tiles under **Configure this module** and **Screen preview** have an arrow, because they go somewhere.
- **Configure this module** has six pages, also in the side menu: Disciplines, Referral channels, Workflows and lifecycle, Therapy rules, Reports and Screen preview. They hold the limits every provider works within. The configuration for one provider is separate, under **Module configuration**.
- Switching a discipline off under **Disciplines** shows on the overview and in the count under **Reports**. The old screens don’t show how such a change is published, so there is no publish step.
- Reports says 4 providers, as its old screen does. The other screens say 3.
- What the three tiles under **Screen preview** open has no old screen yet, and says so.

### The module’s other pages

- The menu has five groups, as in the old app: Module, Configuration, Build, Rehabilitation and Operations. The six pages under **Configure this module** stay there and are not repeated under Rehabilitation.
- **Rehab library** has four lists: exercises, outcome measures, SOAP measures, and equipment and consumables. All four use one component, with search, filters that show counts, and sorting. What Add, Edit, Retire, View and Preview open has no old screen yet, and says so.
- **Front desk features** opens the settings of a feature in a drawer.
- **Workflows** holds the rules that run on the patient journey. **New rule** adds one to a draft, and publishing the draft makes the next version. Rules, Fields and forms, Publish and versions, and Preview and test all read the same rules, so a new rule shows on each of them once it is live.
- **Preview and test** works out which rules run for the values picked. A rule that is off by default doesn’t run. While there is a draft, a choice between the published rules and the draft appears.
- The switches in **Feature catalogue**, the choices in **Role menus** and the switches in **Disciplines** go into one draft, which **Release features** lists and checks. Publishing it and pausing the module for a provider have no old screen yet.
- **Releases** shows which version each provider runs. The Provider filter works on the version history.

### Module configuration

- The side menu follows the old app’s tabs. **Provider profiles** holds Profile and readiness, and Features. **Capabilities** holds Disciplines, and Care settings and operations. **Workflow** holds Patient entry, Steps and owners, and Pages and fields. **Forms and approval** holds Sign-off and approvals, Note templates, Forms and messages, and Ownership. **Billing** holds Billing options, Rates and packages, and Billing rules. **Preview** holds Configuration previews and Screen preview. **Publish history** holds Draft, publish and history, and Module structure changes. Scheduling, Patient experience and Reports are single pages. A main item opens on its first page, and pressing it again folds it. **Review & publish** is reached from the button at the bottom, as before.
- **Profile and readiness** has the provider profiles, then the table of what the published configuration controls: each discipline, care setting and operation, whether it is live, where it applies, and what the draft changes. The same switches are changed under **Capabilities**.
- **Changes** at the bottom lists what the draft changes, from any page.
- The settings, their first values and their wording come from the old app. These have no old screen to follow yet, and say so: the IPD steps, the step list and permissions views, the admin and therapist pages, the fields of every page except Registration, the signed output, the fields of the other note templates, six of the seven lists under Rates and packages, what a preview or a migration opens, Screen preview, and Module structure changes.
- Each setting says where its value comes from: the template, a preset, or a local change. A facility can have its own value.
- Three states are kept apart: what is published, the saved draft, and what changed since the last save. Setting something back to what it was takes it off the list of changes. Leaving with unsaved changes asks first.
- A provider profile fills the draft, and Undo takes it back.
- **Features** starts with five ways to fill the draft. Undo takes back each one.
  - **Guided setup** is described below.
  - **Copy from a provider** copies the workflow, the owners and the feature switches. The old screens count each provider’s local changes but don’t name them, so the template’s values are copied.
  - **Template** has the same three templates as **Steps and owners**, and marks the one in use.
  - **Advanced** goes straight to an editor. Masters opens **Rates and packages**. Roles and permissions has no old screen yet.
  - **Describe in words** stands in for the AI. It reads the text for who registers and books, and who checks in and hands over, then opens Guided setup with those answers to check.
- **Guided setup** asks eight questions. The same answers decide who does the first four steps in **Steps and owners**, so a change in one shows in the other.
- **Steps and owners** starts from one of three templates. A step opens in a drawer, and nothing changes until it is applied to the draft. Discharge and care plan sign-off are protected: only a physician does them.
- In **Pages and fields**, protected fields can’t change, and some fields can be optional but never hidden. The preview shows the draft or what is published.
- A physician always approves the care plan before sessions start. This one rule goes against the old screens, which also offered a therapist: question 6 in Guided setup can’t be changed, the care plan form can’t be turned off, and only physicians can be chosen under **Sign-off and approvals**.
- In **Rates and packages**, session length and rate change with the buttons, the arrow keys or by typing. The rows for them under **Ownership** follow.
- **Billing options** lists the packages offered to new patients, and **Reports** the outcome measures. Both follow the disciplines that are on.
- In **Billing rules**, the next invoice number starts with the invoice prefix. Changes to billing need the finance head’s approval, as the old app says for commercial changes.
- **Draft, publish and history** shows the draft, and each publish adds a version to the history.
- **Note templates** belong to the platform, so they stay out of the provider’s draft and are saved as they change.
- **Ownership** lists 68 settings with who can change them and who approves. It is for reference.
- **Search any setting** goes to the setting itself, on whichever page it is. It also finds note templates and the settings on the Ownership page.
- **Review & publish** lists what changed and who has to approve it. Clinical and commercial changes need an approval before they can be published, routine ones don’t. The old screens don’t show how an approval arrives, so it is set in Prototype controls.
- Publishing affects new work only. Started episodes keep their version.

## Module entitlements

- One page, at `#/entitlements`. It carries the content of the old app’s screen and nothing else.
- **Providers added by PositiveHealth** is empty, as in the old screen. What a provider looks like there has no old screen yet, so creating one in Final review doesn’t add it.
- The table lists each provider with its plan, its module, how much it is used, and whether the module is on. Every column sorts, and it opens sorted by usage.
- A module tied to a contract, or paused because the provider is suspended, has a lock and its switch can’t be changed. KD Hospitals is the only one that can be switched. The old screen doesn’t show a confirmation, so there is none.

## Apps and channels

These screens carry the content of the old app’s screens and nothing else. Its five tabs are now a side menu.

| Address | Screen |
| --- | --- |
| `#/apps` | Tenants: which apps each provider uses, and what to check before KD Hospitals goes live |
| `#/apps/branded-requests` | Branded requests. There are none, as in the old screen. What a request looks like has no old screen yet. |
| `#/apps/releases` | Releases: the app versions, and which changes need an app update |
| `#/apps/operations` | Operations: activity counts and operational issues |
| `#/apps/hospital-overrides` | Hospital overrides: what hospitals may change |

- The old table put the patient app and its branding in one column. They are two columns here, so the providers are easier to compare.
- The checks and the issues share one list: what it is, what it means for now, and on the right the part of the app or what has been done.
- Hospital overrides has a card for each answer, instead of the same label on every row.
- Nothing here opens or changes anything, as in the old screens, so no row or card has an arrow.
- The patient named under the checks is made up.

## Masters and terminology

- One page per master: `#/masters/icd-10`, `snomed-ct`, `loinc`, `drug-catalogue`, `units`, `outcome-scales` and `rehabilitation`. `#/masters` opens ICD-10. The content is the old app’s and nothing else.
- The menu shows the release each master is on, and marks the ones with a newer release. The number above the menu counts them.
- **Review Sep 2026 release** on SNOMED CT opens what the release brings, above the facts. The button steps aside meanwhile, so there is one main button at a time. **Later** closes it. **Publish to providers** moves the master to the new release and clears its mark.
- **Review Nov 2026** on the Drug catalogue has no old screen for what it brings yet, and says so.
- The tables hold the old screens’ sample codes, not the full lists. Search looks at every column and marks what it found. A column sorts up, then down, then goes back to the list’s own order.
- **Rehabilitation** lists the module’s own masters. Its button opens **Rates and packages** in the Module configuration.
- A read-only viewer sees that an update is waiting, but not the buttons.

## Clinical content library

Open it at `#/content-library`, or from **Clinical Content Library** in the side menu.

- The tabs of the old app are the menu: `#/content-library` (assessment forms), `goal-sets`, `care-plan-templates` and `licence-register`. Its four alert cards are the sub menus of **Clinical alerts**: `allergies`, `medicines`, `conditions` and `safety`. The content is the old app’s and nothing else.
- What was the same on every row is said once: the owner under the page’s name, and “Confirm current terms with the licence holder before go-live” above the seven instruments that need a licence.
- **Speciality** changes the forms, goal sets, care plans and instruments. Rehabilitation, Cardiology and Dentistry have some, the other four are empty. The clinical alerts are the same for all.
- **Edit** on *Physiotherapy initial · neurological* opens `#/content-library/assessment-forms/P-A01`: its name, discipline, condition group and fields, with publishing and the version history beside them. A locked field can be moved but not removed. **Save draft**, **Send for clinical review**, **Approve and publish** and **Retire** change the status here and in the list.
- **Preview** on that form shows it as it is filled in, over the list or over the page that edits it. It follows the changes, also those not saved yet.
- **Add term** opens a drawer with the term, its code and its group. The new term joins the list until you restart the scenario.
- **Preview** and **Edit** on the other rows, **View**, **Upload masters**, **Add outcome measure** and the **New** and **Add instrument** buttons say they aren’t part of the redesign yet, because there is no old screen for them.

## Renewals

- One page, at `#/renewals`, under Commercial and Support. It carries the content of the old app’s screen and nothing else.
- Four figures that only inform, then **Subscriptions up for renewal**: each provider’s plan, renewal date, status and next step, and the note about KD Hospitals’ quote.
- A provider’s name leads to Subscriptions, and the quote to Orders and Quotes. The old screen has no buttons, sorting or filters here, so there are none.
- A subscription renews on the day its contract ends under Subscriptions. For Heart Institute and Eye Hospital the old screen had other dates.

## Plans and pricing

One page, at `#/pricing`, under **Commercial and Support**: the three plans and the add-ons. It carries the content of the old app’s screens and nothing else.

- **Edit plan** opens a drawer with the plan’s price, the staff users included, the price per extra user, and whether it is sold online too. All three plans use the same drawer.
- **Publish** gives the plan its next version. The card shows the new version and says that current customers stay on the one before until renewal. The add-ons and the module overview follow the new prices.
- Enterprise leaves its staff users and the price per extra user to the contract, so those two fields can stay empty.
- “Waived online” shows only while a plan is sold online.
- A published plan stays until you restart the scenario or reset the prototype. The onboarding Plan and billing step keeps its own prices in `js/plan.js`, so they don’t change with it.
- A read-only viewer doesn’t see **Edit plan**.

## Trials

One page, at `#/trials`. It carries the content of the old app’s screen and nothing else.

- **Length**, **Staff users** and **Patients** count for every trial at once: the figures, the statuses and the usage bars follow. All combinations in the old screens come out as they are there.
- The status comes from the length and the days that have passed. A trial runs, then shows **Ends in** for its last 7 days, is read-only for 14 days after its end, and is suspended after that. Reminders go out 7, 3 and 1 days before the end.
- **Extend 14 days** makes that one trial 14 days longer, counted from its start, and Undo takes it back. The old screens don’t show what it does, so this follows from its name.
- The old screens don’t show how active Nova Rehab Centre was during its trial, so that is a dash when an extension makes it active again.
- What **Preview as the hospital**, **Convert** and **End** open has no old screen yet, and says so.
- A read-only viewer sees the page without the buttons on each trial, and can’t change the plan.

## Orders and quotes

One page, at `#/orders`, under **Commercial and Support**. It carries the content of the old app’s screens and nothing else.

- **New quote** opens the drawer empty, and **Edit** opens it filled in. The old recording cuts off the drawer’s title, so it takes the name of the button.
- The first invoice is the monthly price for each month of the billing period, plus the setup fee less its discount, plus 18% GST. KD Hospitals: ₹3,50,000 × 12 + ₹6,00,000, and GST makes it ₹56,64,000. The term doesn’t change it.
- **Save draft** only needs a customer. **Send to customer** checks everything first. **Send quote** on a row sends it at once, or opens the drawer if something is missing.
- A quote that is sent has the status **Sent** and today’s date, and can’t be edited. The old screens stop before this, so the word follows from the button.
- **Open quotes** and the number to send follow the list. Saving or sending doesn’t change the other three figures, because nothing is paid by it.
- “Paid this month” says November 2026, as the old screen does, although today is 2 December.
- A read-only viewer sees the list without the buttons.

## Subscriptions

These screens carry the content of the old app’s screens and nothing else. Its two tabs are still tabs, because a side menu would squeeze the seven columns.

| Address | Screen |
| --- | --- |
| `#/subscriptions` | Subscriptions: each provider’s plan, billing, recurring price, next invoice, contract end and what is outstanding |
| `#/subscriptions/plan-catalogue` | Plan catalogue: the three plans, and **Edit draft** |

- The filters show how many subscriptions each status has, among the ones the search finds. A status without any can’t be picked. Search looks at the provider’s name and the SUB and PRV numbers.
- A column sorts up, then down, then goes back to the list’s own order. **Recurring** compares what each price comes to a month. Nothing outstanding stays at the end.
- An overdue amount says so under the amount, with an icon, and whether the grace period still runs. The old screen had that note beside the status.
- The old screens don’t show what a subscription opens, so the rows only inform.
- **Edit draft** changes the monthly price and shows the three prices now and after. A quarter takes 5% off and a year 10%. **Publish** stays off until the price changes, then gives the plan its next version, here and in Plans and Pricing. The subscriptions keep their prices.
- The plans come from `js/pricing.js`: name, version, price, users, facilities and setup. Beds, modules and support are only in the plan catalogue, as are the unlimited users and facilities of Enterprise.
- A read-only viewer doesn’t see **Edit draft**.

## Platform billing

- One page, at `#/platform-billing`. It carries the content of the old app’s screens and nothing else.
- **Needs attention** stood in a narrow column beside the table. It is now the first thing on the page, with one button on each row. **Open subscription** goes to Subscriptions.
- The figures, the line that explains the outstanding amount, the filter counts and the Needs attention list are all worked out from the invoices in `js/platform-billing.js`.
- **Review** on the bank transfer opens a drawer. Verifying pays the invoice, and rejecting asks for a reason and leaves it unpaid. Either way the transfer leaves the list.
- **Create draft invoice** adds a draft to the table and to the list. The figures stay as they are, because a draft isn’t issued yet.
- The old screens only show **This month**. **This year** and **All time** follow from the invoices, which are all from 2026. **This quarter** and **Custom** say they aren’t part of the redesign yet, and so do the amount for additional users, an invoice’s own page, **Resolve** and **Follow up**.

## Platform users and roles

These screens carry the content of the old app’s screens and nothing else. Its two tabs are still tabs, because a side menu would squeeze the access table.

| Address | Screen |
| --- | --- |
| `#/platform-users` | Users: everyone by role, with status, MFA and last sign-in, and **Invite** |
| `#/platform-users/roles` | Roles: 50 access areas for seven roles, **New role** and **Invite** |

- **Invite** opens a drawer: the name, the part of the work email before the @, and the role. The new user shows as **Invited**. A new Super Admin shows as **Waiting for approval**, because a second Super Admin has to agree.
- In the access table, a press takes an access from none to **View** to **Edit** and back to none. A changed one has a line around it, and the bar at the bottom counts the changes until they are saved or discarded. They stay when you switch tabs. Setting one back to what it was takes it off the count.
- Super Admin can edit everything, and nobody can change who may see **Platform users and roles** or **Platform settings**. Those have a lock.
- The table is one stop for the Tab key. The arrow keys, Home and End move inside it.
- Where the table is too narrow for seven roles, it shows one role at a time, chosen above it.
- The access starts as it is in the old screens: `ACCESS` in `js/platform-users.js`, one line per area.
- What **More** on a user and **New role** open has no old screen yet, and says so.
- A read-only viewer sees both tabs without the buttons.

## Platform settings

- One page, at `#/platform-settings`. It carries the content of the old app’s screens and nothing else.
- **Ready to sell** counts how many of the five cards are configured: company and tax, invoicing, payment gateway, email, SMS and WhatsApp, and plans published.
- **Mark WhatsApp verified** sets that card to Configured and moves the count to 5 of 5. It stays that way until you restart the scenario or reset the prototype. The old screens don’t show the text for 5 of 5, so that line is new.
- The number of plans, and how many are sold online, comes from Plans and Pricing, and **Open plans and pricing** goes there.
- The next invoice number is the old screen’s own. Platform Billing already lists later ones.
- A read-only viewer doesn’t see **Mark WhatsApp verified**.

## Hospital administrators

- One page, at `#/hospital-administrators`. It carries the content of the old app’s screen and nothing else, apart from the mobile numbers, which are made up.
- **Administrators** lists each provider with its primary and secondary administrator. The search looks in names and email addresses, the filter counts come from the rows, and a third press on a column heading brings the first order back. **Export CSV** saves the rows on show.
- The row of KD Hospitals is marked, because the card **KD Hospitals · administrator invitations** under the table is about it. Its two administrators are in one layout, the primary one with its four steps.
- A provider’s name and **Back to providers** go to Providers.
- What the **…** and history buttons, **Ask them to add one** and **Continue to go-live checklist** open has no old screen yet, and says so.

## Domains and deployments

One page, at `#/domains`, under **Healthcare Providers**. It carries the content of the old app’s screens and nothing else.

- Four figures that only inform, then **Providers**: the one with its own domain, and a line that opens the three on the standard setup. Search finds a provider by name, tenant ID or address, on both.
- **Add domain or deployment** opens a drawer: a custom domain or a dedicated deployment, and the provider. **Continue** opens that provider, on its Domain or its Deployment tab.
- KD Hospitals’ Domain tab is the one the old recording shows. Its Deployment and History tabs, **Record a domain request** and Metro Physio Clinics’ three tabs say they aren’t part of the redesign yet.
- Heart Institute and Clinic Network show “Default address only”: no old screen gives their addresses. Their tenant IDs come from the old Providers page.
- The next maintenance is Tue 1 Dec 2026, as the old screen says, although today is 2 December.
- Addresses are plain text, never links.

## Providers

- One page, at `#/providers`, under Healthcare Providers. It carries the content of the old app’s screen and nothing else.
- The old screen had **Add a provider** in a card of its own above the table. Here it is a button beside **Onboard provider**, and the card’s note is at the top of the drawer it opens.
- The filters count every provider. KD Hospitals counts as **Onboarding**: its status is Not active yet until its quote is paid, as under Subscriptions and Renewals. Search looks at the name and the ID.
- Provider, Onboarded, Contract end and Status sort, as on the old screen: up, down, then back to the list’s own order.
- Under each name is what the provider needs from us. **Renew contract** leads to Renewals, and the overdue amounts and the bank transfer to Platform Billing. The old screens don’t show what **Finish go-live** opens, or what is behind +1 and +2.
- A contract that ends within 90 days is marked, and so is a provider that uses at least 80% of its users.
- Only the name is needed to create a provider, because that is the only message the old screen shows. The new provider joins the list as Onboarding, with a dash for what isn’t known yet. Provider types come from the Organisation step, and packages from `js/pricing.js`.
- The old screen counts two closed providers but doesn’t show them, so **Closed** and **Show closed providers** say they aren’t part of the redesign yet. So does the “…” button.

## Support access

One page, at `#/support-access`, under **Commercial and Support**. The list carries the content of the old app’s screen and nothing else.

- **Request access** opens a drawer. The old recording never opens it, so it asks for what the list shows: provider, area, patient records, reason, ticket and how long. It offers only the providers, areas and lengths the list names. A new request comes after the others that wait, as in the old list, where the oldest is on top.
- **Cancel** and **End now** act at once, because the old screen shows no question. **Undo** in the message takes it back. “Cancelled” follows from the button.
- What **Open read-only** opens has no old screen yet, and says so.
- The old list has no column headings, so they are only read out by a screen reader.
- SR-2317 is also under Approvals. Each menu keeps its own data, so cancelling it here doesn’t change it there.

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
| Providers | Five providers · Adding a provider · Adding, name missing · Provider created · Closed providers · Search finds nothing · Loading · Couldn’t load |
| Module Catalogue | All modules · One category · Filters combined · Modules in beta · Search finds nothing · Loading · Couldn’t load |
| Module overview, and the module’s other pages | The page · Loading · Couldn’t load |
| Rehab library, Exercises | Filters on · Search finds nothing, as well as the three above |
| Front desk features | Settings of one feature, as well as the three above |
| Workflows | New rule · A rule in the draft · Publishing the draft, as well as the three above |
| Preview and test | Trying the draft · No rule runs, as well as the three above |
| Publish and versions | A rule in the draft, as well as the three above |
| Feature catalogue, Role menus | Changes in the draft, as well as the three above |
| Release features | Changes in the draft · A check does not pass, as well as the three above |
| Releases | A provider with no version, as well as the three above |
| Plans and Pricing | The page · Editing a plan · Editing, details missing · New version published · Loading · Couldn’t load |
| Approvals | Three to approve · A request open · One approved · Nothing left to approve · Loading · Couldn’t load |
| Renewals | Four subscriptions · Loading · Couldn’t load |
| Orders and Quotes | A quote to send · Editing a quote · New quote · New quote, details missing · Quote sent · Loading · Couldn’t load |
| Domains and Deployments | The page · Standard setup open · Adding a domain or deployment · Adding, no provider chosen · KD Hospitals · Search finds nothing · Loading · Couldn’t load |
| Module Entitlements | Five providers · A module switched off · Loading · Couldn’t load |
| ICD-10, LOINC, Units, Outcome scales | Up to date · Search finds nothing · Loading · Couldn’t load |
| SNOMED CT | Update available · Reviewing the update · Update published · Search finds nothing · Loading · Couldn’t load |
| Drug catalogue | Update available · Reviewing the update · Search finds nothing · Loading · Couldn’t load |
| Rehabilitation masters | Template · Search finds nothing · Loading · Couldn’t load |
| Tenants, Releases, Operations and Hospital overrides, under Apps and Channels | The page · Loading · Couldn’t load |
| Branded requests, under Apps and Channels | No requests · Loading · Couldn’t load |
| Assessment forms, Goal sets and Care plan templates | The page · Cardiology · Dentistry · Nothing in the speciality · No drafts · Search finds nothing · Loading · Couldn’t load |
| Edit assessment form | The page · Preview open · Field added · Details missing · Draft · In review · Retiring, to confirm · Retired · Loading · Couldn’t load |
| Licence register | The page · Cardiology · Dentistry · Nothing in the speciality · Search finds nothing · Loading · Couldn’t load |
| Allergies, Medicines, Conditions, Safety and communication, under Clinical alerts | The page · Adding a term · Adding, details missing · Term added (Medicines) · Search finds nothing · Loading · Couldn’t load |
| Subscriptions | Five subscriptions · Suspended only · Search finds nothing · Loading · Couldn’t load |
| Plan catalogue, under Subscriptions | Three plans · Editing a draft · Editing, price changed · Editing, price missing · New version published · Loading · Couldn’t load |
| Trials | 30 days, 10 users, 50 patients · five combinations with 14 days · A trial extended · Loading · Couldn’t load |
| Platform Billing | The page · Verifying the transfer · Rejecting the transfer · Transfer verified · Transfer rejected · Creating a draft invoice · Creating a draft, SMS pack · Draft invoice created · Search finds nothing · Loading · Couldn’t load |
| Platform Settings | 4 of 5 ready · WhatsApp verified, 5 of 5 · Loading · Couldn’t load |
| Users, under Platform Users and Roles | Eleven users · Inviting a user · Inviting, details missing · Invite sent · Search finds nothing · No suspended users · Loading · Couldn’t load |
| Roles, under Platform Users and Roles | Seven roles · A change not saved · Search finds nothing · Loading · Couldn’t load |
| Hospital Administrators | Five providers · Needs attention · Search finds nothing · Loading · Couldn’t load |
| Support Access | Four sessions · Requesting access · Requesting, details missing · Access requested · Request cancelled · Access ended · Loading · Couldn’t load |
| Module configuration | No draft · Draft, not published · Unsaved changes · Read-only · Loading · Couldn’t load |
| Note templates, SOAP progress note v2.1 | Version 2.1 is a draft · Version 2.1 is in review · Read-only |
| Ownership | Every setting · Overridden · Search finds nothing |
| Review & publish | No draft · Approval required before publishing · Approved · Publishes directly · Confirm publishing · Published · Read-only |

Finer controls:

- **List:** signed-in role (super admin or read-only viewer), and whether "Create provider" succeeds or fails.
- **Organisation step:** web address state (available, unchecked, taken, check fails, reserved, invalid, empty).
- **KYC step:** what happens to an uploaded document (verified, doesn’t match, fails), and where the agreement is.
- **Final review:** who is signed in (onboarding or the reviewer), and whether "Create provider" succeeds or fails.
- **Every step:** autosave that works, gets stuck or fails. Switching back to **Works** saves the waiting changes. A submitted step has nothing to save, so the control is hidden there.
- **Module catalogue screens:** who is signed in, and on Review & publish whether the change is approved.
- **Module Entitlements:** who is signed in.
- **Masters and Terminology:** who is signed in.
- **Plans and Pricing:** who is signed in.
- **Clinical Content Library:** who is signed in.
- **Subscriptions:** who is signed in.
- **Trials:** who is signed in.
- **Orders and Quotes:** who is signed in.
- **Platform Users and Roles:** who is signed in.
- **Platform Settings:** who is signed in.
- **Everywhere:** slow network and reduce motion.

**Copy link to this state** copies a URL that opens the same screen and scenario, for example `#/onboarding/PRV-10047/organisation?s=errors`.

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
- `js/catalogue.js`: the Module Catalogue flow: its data, the catalogue and the module’s menu.
- `js/module-overview.js`: the module overview, the pages under Configure this module, and what opens from them.
- `js/module-pages.js`: Features and capabilities, Provider assignments, What providers configure, Platform template and How configuration works. It also collects the pages of the files below.
- `js/module-library-data.js`, `js/module-library.js`: the four lists of the Rehab library.
- `js/module-desk-data.js`, `js/module-desk.js`: Front desk features and their settings.
- `js/module-build-data.js`, `js/module-build.js`: the Build pages.
- `js/module-rehab-data.js`, `js/module-rehab.js`: Feature catalogue, Release features, Role menus, Usage and adoption, and Releases.
- `js/pricing.js`, `css/pricing.css`: Plans and Pricing. The module overview reads the plans from it.
- `js/module-config-data.js`: every setting of the Rehabilitation configuration, with its wording and first value.
- `js/module-config-forms-data.js`: sign-off, note templates, forms and messages, and who owns each setting.
- `js/module-config.js`: the configuration workspace: values, the draft, publishing and scenarios.
- `js/module-config-parts.js`: guided setup, features, patient entry, steps, pages and fields, and the search across settings.
- `js/module-config-ops-data.js`: scheduling, billing, patient experience, reports, preview and publish history.
- `js/module-config-forms.js`: the four pages under Forms and approval.
- `js/module-config-ops.js`: the pages from Scheduling to Publish history.
- `js/module-config-pages.js`: the other pages of that workspace, and the workspace itself.
- `css/catalogue.css`: styles for the Module Catalogue flow, and the cards of Plans and Pricing.
- `js/approvals.js`, `css/approvals.css`: Approvals.
- `js/domains.js`, `css/domains.css`: Domains and Deployments.
- `js/entitlements.js`, `css/entitlements.css`: Module Entitlements.
- `js/masters.js`, `css/masters.css`: Masters and Terminology.
- `js/apps-channels.js`, `css/apps-channels.css`: Apps and Channels.
- `js/content-library.js`, `css/content-library.css`: Clinical Content Library. `js/content-library-form.js` has the page that edits a form, and its preview.
- `js/renewals.js`, `css/renewals.css`: Renewals.
- `js/subscriptions.js`, `css/subscriptions.css`: Subscriptions. It reads the plans from `js/pricing.js`.
- `js/trials.js`, `css/trials.css`: Trials.
- `js/orders.js`, `css/orders.css`: Orders and Quotes.
- `js/platform-billing.js`, `css/platform-billing.css`: Platform Billing.
- `js/platform-users.js`, `css/platform-users.css`: Platform Users and Roles.
- `js/platform-settings.js`, `css/platform-settings.css`: Platform Settings.
- `js/support-access.js`, `css/support-access.css`: Support Access.
- `js/controls.js`: the prototype controls panel.
- `js/app.js`: the shell (sidebar and its menus, header, modal, toasts).

A new flow registers itself with `PH.defineFlow` (see the end of `js/catalogue.js`): its menu, address, screens, scenarios and controls. The shell, routing and controls panel pick it up from there.
