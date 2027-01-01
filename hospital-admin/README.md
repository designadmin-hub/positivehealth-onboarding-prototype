# PositiveHealth · Hospital Admin prototype

The hospital's own administration app. It has the same layout as Platform Admin, in teal instead of indigo unless other colours are picked under Branding, with the KD Hospitals logo.

- Served with the Platform Admin prototype, at `/hospital-admin/`. No build step.
- The side menu follows the KD Hospitals screens; the page content follows the KN Hospitals screens, shown under the KD Hospitals name.
- Built: Overview, Organisation & Facilities, Departments, Branding, and People & Access (the old "Staff and invitations"). Every other menu says it isn't designed yet.
- **Sign-in page**: `login.html`, also opened by Sign out. The dropdown at the top of its left panel switches between eight designs, numbered 1, 4 and 7 to 12 (2, 3, 5 and 6 were removed); `login.html?v=7` opens one directly. Any email and password sign in, and nothing is sent.
- **The role dropdown** beside Prototype controls switches between Hospital admin and the Front desk app, which has its screens listed there (`js/roles.js`, used by both apps).
- **Prototype controls** (or press P) switches the screen and the scenario: **Team invited**, or **Just started**, which matches the old Overview with no departments yet.

## One main button

A page or a dialog has one solid button (`b1`), its main action. Row actions are outlined or icons, and what is chosen is a tint of the secondary colour (a soft tint in the side menu, white with a shadow on a switch). The Front desk app follows the same rule and shares `css/shell.css`.

## Containers

Containers are subtle greys, never a tint of the primary colour: `--bg` behind the page, `--p-50`, `--p-75` and `--p-100` from lightest to darkest for hovers, icon tiles and avatars. The primary colour stays on the text, icons and solid button on them.

## Coloured icons

`<ico i="users violet">` is an icon on a pale tile, on figures, card headings and empty pages. Seven tones (`tn-…` in `css/shell.css`), fixed whatever the primary colour is. One meaning keeps one tone: people violet, appointments blue, waiting amber, facilities cyan, departments orange, arrived and clinical green, money and safety rose. `PH.toneOf(key)` gives a person's initials or an undesigned menu its tone. Icons on buttons, fields and rows stay plain, and status labels keep their own colours.

## Secondary colour

Set under Branding, blue at first. "Match primary" goes back to greys and the primary colour everywhere. `js/theme.js` gives `--x-e` (lines and solid fills, with `--x-on` on it), `--x-t` (text) and the tints `--x-50`, `--x-75` and `--x-100`.

- Solid: the line under tabs, the progress bar, the number of the current step, the tick or dot of a chosen tile, the edge of a row just added, and the avatar on a light header.
- Tint: the current step, counts and "Next" (`pl-ind`), chosen chips, days, times, clinicians and tick tiles, and a row just added.
- Never: buttons, links, switches, form ticks, focus rings and the side menu. They keep the primary colour.

## Shadows and outlines

Outlined buttons, and choices that look like one (chips, days, times, tick tiles), have a thin light grey outline and no shadow: `--ln`, and `--ln-h` on hover, never the primary colour. Cards, tiles and the chosen side of a switch have a subtle shadow and no stroke: `--sh-1` for tiles and what is chosen, `--sh-2` for cards, `--sh-3` on hover. Other strokes stay only on fields to type in, between rows, on tick boxes, and as the keyboard focus ring (`--p-e`). A field in use has a `--p-400` border with a soft ring.

## Branding

The Front desk app has the same Branding page. Colours, page width and menu style belong to both apps: a change shows at once, without Save, is kept in the browser, and the other app follows even while it is open in another window (`js/menu-style.js`).

**Page width** is Max width (pages stop at 1440px, as at first) or Full width. The two look the same until the window leaves more than 1440px beside the menu.

## Menu style

Branding has six switches that restyle the side menu of both apps, one by one, to show clients a few variations: coloured icons, clear selected item, live counts, small groups, background depth and softer search box. All are off at first, which is the normal menu.

- `js/menu-style.js` holds the list and the state (`PH.menuStyle`), and puts one class per style on the menu (`m-tiles`, `m-sel`, …). `css/menu-style.css` has one block per class, and each works alone. `js/theme.js` works out their colours from the hospital's own, so the text stays readable on any sidebar.
- Small groups changes only the front desk, because this app's menu always has its groups. Live counts: open invitations here, who is here and today's appointments at the front desk.
- The front desk's menu has a colour per item, this app's one per group. They are chosen to tell neighbours apart, so they can differ from the icons on the pages.

## Files

- `js/store.js`: sample data, the side menu, state and routing.
- `js/pages.js`: the pages and their drawers.
- `js/branding.js`: the Branding page, where the colours, the page width and the menu style are set; its cards (`PH.BrandingCards`) are also the Front desk app's Branding page. `js/theme.js` works out every shade from those three, keeps text readable on them, and remembers them in the browser.
- `js/app.js`: the shell. `js/components.js`: icons and small shared parts.
- `login.html`, `css/login.css`: the sign-in page. `js/login-art.js`: its illustrations, drawn in code, and all the wording. `js/login-3d.js`: what the 3D scenes share and variation 8, with Three.js from a CDN; `js/login-3d-world.js` is variation 9 and `js/login-3d-motion.js` variation 10. Variations 11 (`js/login-3d-glass.js`) and 12 (`js/login-3d-mocap.js`) share the anatomical figure in `js/login-figure.js`; its model is `models/figure.bin`, under CC BY 4.0, so the credit on the page must stay (`models/CREDITS.txt`). `js/login.js`: the slides, the dropdown and the form.
- `css/shell.css`: copied from Platform Admin's `app.css` and recoloured. `css/pages.css`: what these pages add.
