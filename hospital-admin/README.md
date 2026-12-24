# PositiveHealth · Hospital Admin prototype

The hospital's own administration app. It has the same layout as Platform Admin, in KD Hospitals' colours (slate, blue and orange) instead of indigo.

- Served with the Platform Admin prototype, at `/hospital-admin/`. No build step.
- The side menu follows the KD Hospitals screens; the page content follows the KN Hospitals screens, shown under the KD Hospitals name.
- Built: Overview, Organisation & Facilities, Departments, and People & Access (the old "Staff and invitations"). Every other menu says it isn't designed yet.
- **Prototype controls** (or press P) switches the screen and the scenario: **Team invited**, or **Just started**, which matches the old Overview with no departments yet.

## Files

- `js/store.js`: sample data, the side menu, state and routing.
- `js/pages.js`: the pages and their drawers.
- `js/app.js`: the shell. `js/components.js`: icons and small shared parts.
- `css/shell.css`: copied from Platform Admin's `app.css` and recoloured. `css/pages.css`: what these pages add.
