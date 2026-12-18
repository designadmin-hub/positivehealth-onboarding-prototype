# PositiveHealth · Provider onboarding prototype

A clickable prototype of two Platform Admin screens:

1. **Provider onboarding list**: every provider in onboarding, with status, progress, overdue tasks, next step, go-live date and lead.
2. **Organisation step**: step 1 of 6 in onboarding a provider (identity, people, legal and tax, registration and accreditation, brand and region).

**Open it:** https://designadmin-hub.github.io/positivehealth-onboarding-prototype/

All data is made up. "Today" is Wednesday 2 December 2026.

## Prototype controls

Click **Prototype controls** in the header, or press **P**, to open the panel. It changes the screen live.

| Screen | Scenarios |
| --- | --- |
| Onboarding list | Mixed progress · All on track · Loading · Couldn't load · No providers yet · Search finds nothing |
| Organisation step | In progress · Just started · All sections complete · Validation errors · Submitted (read-only) |

Finer controls:

- **List:** signed-in role (super admin or read-only viewer), and whether "Create provider" succeeds or fails.
- **Organisation step:**
  - Web address state (available, unchecked, taken, reserved, invalid, empty) and a server error on the availability check.
  - People present or not, and each administrator's invitation (not sent, sent, expired, accepted).
  - Entity type (changes which company number is asked for) and GST registration.
  - Registrations present or not, and the JCI certificate (valid, renewal due, expired).
  - Brand colour that passes or fails contrast, and autosave that works, hangs or fails.
  - Expand or collapse all sections.
- **Everywhere:** slow network, reduce motion, and highlight clickable areas.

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
- `js/org-template.js`: the Organisation step markup, generated from the design.
- `js/org.js`: the Organisation step logic.
- `js/controls.js`: the prototype controls panel.
- `js/app.js`: the shell (sidebar, header, modal, toasts).
