# PositiveHealth · Front desk prototype

The hospital staff's workspace, as the front desk uses it: booking a patient, registering them and marking them arrived. It looks like Hospital Admin and follows the colours picked there under Branding.

- Served with the other prototypes, at `/front-desk/`. No build step. Vue 3 from a CDN.
- The content follows a recording of the old app. The people, doctors, phone numbers and emails are made up. "Today" is Thursday 31 December 2026, 14:30.
- A menu that has no page yet says "This screen isn't designed yet".
- **The role dropdown** beside Prototype controls shows who is signed in, Hospital admin or Front desk, and opens the other role's app or any front desk screen. It is `../hospital-admin/js/roles.js`, shared by both apps. Signing out and in again keeps the role.
- **Prototype controls** (or press P) switch the screen and the scenario. `?s=loading` or `?s=error` in the address opens one directly. `/` goes to the search on a page.

## Who edits what

| Files | |
|---|---|
| `index.html`, `js/store.js`, `js/desk-data.js`, `js/shared.js`, `js/desk-shared.js`, `js/app.js`, `css/shared.css`, this file | the Front desk session only |
| `js/<menu>.js`, `css/<menu>.css` | that menu's session only |

`../hospital-admin/` gives the look: `css/shell.css`, `css/pages.css`, `js/theme.js` (the colours), `js/components.js` (icons, switch, help text), `js/menu-style.js` (what Branding sets) and `js/branding.js`, whose cards are this app's Branding page. Both apps share those settings, so a change in one shows in the other. From here, only `js/roles.js` is changed.

## Making a page

`js/<menu>.js` sets `PH.screens['<menu>'] = component`. The menus are `my-day`, `registration`, `patients`, `calendar`, `waiting-room`, `packages-and-payments` (its files are called `packages-payments`) and `appointments`. `branding` comes from Hospital Admin. The shell shows the menu's name as the page's `h1`, the loading and error states, and the green message, so a page starts with a `<page-bar>` and has no `<main>` or name of its own. Header, menu search, page name and breadcrumb are laid out as in Hospital Admin. The page bar's `#actions` go beside the page name; its text, Back and tabs come under it. A page inside a menu gets its name and its last breadcrumb from `SUBS` in `js/app.js`. Its root elements sit 20px apart.

- Address: `#/<menu>/<sub>?key=value`. Read `S.page`, `S.sub` and `S.query` (`const S = PH.store`). Write with `PH.go(menu, sub, query)` or, for an `href`, `PH.link(menu, sub, query)`. A page is not made again when only `sub` or `query` changes, so watch them.
- `#/registration?booking=APT-26-1089` registers the person of a booking.
- `S.handoff = { name, contact, mobile, reason, source }`, then `PH.go('registration')`, carries over what was typed when there is no booking yet. Registration reads it and sets it back to null.
- Scenarios of a menu: `PH.scenarios['waiting-room'] = [{ id, label, run() {} }]`. `run` gets fresh data to change.
- Styles: class names start with the menu's prefix (`md-`, `rg-`, `pt-`, `cn-`, `wr-`, `pk-`, `ap-`). Colours are the variables from `theme.js` (`--p`, `--p-on`, `--p-h`, `--p-e` for borders and icons, `--p-t` and `--p-d` for text, `--p-50` to `--p-400`), never a fixed teal.

## One main button

A page or a dialog has one solid button (`b1`), its main action. Everything else is quieter:

- An action on every row is `b2 fd-rb`: outlined, and solid on the row that is hovered or in use. A row's way to another page is a link, `fd-go`, with an arrow.
- Tabs are text with an underline. What is chosen (menu item, step, side by side choice, day, time) is a tint of the secondary colour (`--x-75`, `--x-100`), explained in Hospital Admin's README; on a switch it is white with a shadow.
- A button with only an icon is `b2 fd-ib`, with an `aria-label` and a `title`.
- Forms share one grid (`.fd-g` in `css/shared.css`, inside `.fd-col`): three equal columns, 16px apart, rows and cards 20px apart. A field takes one column, `.w2` two, `.full` three, and a row may end empty. Inputs, dropdowns and choices are 44px high. A side panel starts on the same line as the first card, so a step title runs above both. Small options go beside their field as tick boxes, never under it on a wide screen.
- In Registration, Next is the solid one until the last step, and then Register and open OPD case is.
- Cards have a shadow (`--sh-1` to `--sh-3`), outlined buttons a light grey line (`--ln`, `--ln-h`), explained in Hospital Admin's README.
- A panel takes `ico="user violet"` for a coloured icon beside its title. The tones and what they mean are in Hospital Admin's README.

## The data

`S.bookings`, one list for every menu:

```
{ id, ref 'APT-26-1089' | null, uhid '2026000027' | null, prv 'PRV-26-522' | null, name, mobile, contact,
  dept 'rehab', doctor id, consultant id | null, team, service, kind 'consult' | 'therapy' | 'scan', date '2026-12-31', time '15:30', min,
  source, campaign, fee, pay 'due' | 'desk' | 'none', status 'Confirmed' | 'Arrived' | 'Completed' | 'Cancelled',
  reason, mobility, interpreter, companion, collect, sendBy, cancelReason, caseId,
  arrival: null | { at '14:28', token 'K2', state 'Waiting' | 'In consultation' | 'Seen', vitals true | false } }
```

- `doctor` is who the booking is with, as Appointments shows it. `consultant` is who will see the patient, as the waiting room shows it; null reads "Any consultant". The recording shows different doctors in the two places.
- Without a `uhid` the person is provisional and not registered yet.
- `S.patients`: `{ uhid, name, mobile, caseId, … }` plus everything the registration form holds.
- `S.time` is now, `PH.TODAY` today, `PH.DOCTORS`, `PH.DEPARTMENTS`, `PH.SOURCES` and `PH.SERVICES` the lists.

Reading: `PH.booking(id)`, `PH.patient(uhid)`, `PH.doctor(id)`, `PH.withWhom(b)`, `PH.consultantOf(b)`, `PH.when(b)`, `PH.payLine(b)`, `PH.feeLabel(b)`, `PH.listed(range)`, `PH.count(range)` (without the cancelled), `PH.expected()`, `PH.here()`, `PH.find(text, 'patients'?)`, `PH.freeTimes(doctor, date)`, `PH.nextFree(doctor)`, `PH.firstFree()`, `PH.day(iso)`, `PH.dayFull(iso)`, `PH.rupees(n)`, `PH.ageOn(iso)`.

Changing, only through these: `PH.book(x)`, `PH.cancel(id, reason)`, `PH.linkPatient(id, uhid)`, `PH.register(form, bookingId, visit)`, `PH.markArrived(id, token)`, `PH.undoArrival(id)`, `PH.setConsultant(id, doctor)`. `js/store.js` says what each takes.

Telling: `PH.flash(text, { on, act: { label, run } })` is the green message at the top of a page; call it after `PH.go`. `PH.toast(text, 'success', act)` is for small things. `PH.ask({ title, body, yes, bad, run })` asks first. `PH.notYet(label)` is for a button whose screen the recording doesn't show.

### The desk today

`js/desk-data.js` adds what the second recording shows. Its 11:15 is 14:30 here.

- `S.queue`: who is at the desk. `{ id 'R-020', at, how 'arrived · kiosk', name, line, state, detail, flags [], pending, late, act, uhid | null, source 'Walk-in' | 'Online' | 'Referral' | 'Phone' }`. `act` is the row's action: `record` Open record, `token` Give token, `ticket` Open ticket, `call` Call token, `register` Register, `waiting` Waiting room. `PH.queueLine(row)` is the line under the status, `PH.nextToCall()` the row for Call next, `PH.deskFigures()` the numbers `{ booked, arrived, wait, noShows, open, toCall, pending }`.
- `PH.callToken(id)`, `PH.giveToken(id)`; both say so in a toast. The queue is separate from the waiting room's list.
- `PH.STAFF` (who is in), `PH.DESK_TABS` (the three tabs whose lists were never shown).
- Patients with a fuller record have `age, sex, stage, next, does, area, pin, emergency, caregiver, package, paying, consents, vitals`. Raghav Nambiar, `2026000931`, is the patient the recording opens. `PH.visitsOf(uhid)` lists booked visits.
- Bookings can also be `In session`, `No-show` and `Not booked yet` (no time, no `ref` the patient knows), and have `place`, `todo`, `session`, `plan`.

A patient's record is `#/patients/<uhid>?tab=care-plan`; the page name and breadcrumb are the patient's name by themselves. Emergency and Find patient are in the header on every page.

## Shared pieces

Registered for the whole app, so a page needs no `components`. The props are in `js/shared.js`.

| | |
|---|---|
| `<page-bar title text back back-label>`, slot `actions` | the page's buttons beside its name, and the line under it |
| `<panel title note flush>`, slot `side` | a white card |
| `<field label hint error optional v-slot="f">` | around one input: `<input class="f" v-bind="f" v-model="x">` |
| `<seg label options v-model error small hide-label>` | one of a few, side by side |
| `<chips label options v-model multi>` | round choices that wrap |
| `<date-field v-bind="f" v-model title>` | a date, typed or picked |
| `<stepper :steps v-model label>` | the steps of a form |
| `<summary-card title :rows :badge>`, `<facts :rows>` | what is filled in so far |
| `<clinician-pick v-model>`, `<time-pick :doctor v-model:date v-model:time>` | who and when |
| `<banner kind title :on-close>`, slot `action` | a message on the page |
| `<sheet title note side wide @close>`, slot `foot` | a dialog, or with `side` a drawer; `v-if` inside `<teleport defer to="#layer"><transition name="modal">` (`"pd"` for a drawer) |
| `<quick-icons :uhid :name>` | a row's six quick view icons; `PH.quickView(uhid, tab)` opens the dialog itself |
| `<pill :s>`, `<pager v-model:page :total>`, `<icon n>`, `<info-tip about text>`, `<tog>` | small parts |

Layout classes: `.fd-two` with `.fd-col` for a form beside its summary, `.fd-g` (and `.w2`, `.full`) for fields, `.fd-acts` for buttons. From Hospital Admin: `.b1`, `.b2`, `.sm`, `.bad`, `.lnk`, `.f`, `.t` tables, `.kpis`, `.fb`, `.pl`, `.state`.
