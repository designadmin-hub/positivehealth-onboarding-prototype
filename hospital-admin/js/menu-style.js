/* What Branding sets, for both apps: the colours, the page width and the side menu's look.
   Every change shows at once and is kept in the browser. The other app reads it from there, also while it is open in another window.
   The menu's look is six changes to the normal menu, each switched on or off. All are off at first. */
(function () {
  const KEY = 'ph-hospital-menu', WIDTH = 'ph-hospital-width';
  PH.MENU_STYLES = [
    { k: 'tiles', l: 'Coloured icons', t: 'Each on a soft tile' },
    { k: 'sel', l: 'Clear selected item', t: 'Brighter, with a shadow' },
    { k: 'counts', l: 'Live counts', t: 'Numbers beside the menus' },
    { k: 'groups', l: 'Small groups', t: 'Front desk only' },
    { k: 'depth', l: 'Background depth', t: 'A soft glow and shade' },
    { k: 'search', l: 'Softer search box', t: 'No outline' }
  ];
  const read = () => {
    let got = {};
    try { got = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* storage is off, or holds something else */ }
    return Object.fromEntries(PH.MENU_STYLES.map(({ k }) => [k, got[k] === true]));
  };
  const M = PH.menuStyle = Vue.reactive(read());
  PH.setMenuStyle = (to) => { Object.assign(M, to); try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) { /* storage is off */ } };
  /* dark, mid or white: what the coloured icons stand on */
  const side = Vue.ref(''), paint = PH.paint;
  PH.paint = (pick) => { paint(pick); side.value = PH.themeVars(pick)['s-k']; };
  const C = PH.colours = Vue.reactive(PH.savedColours());
  PH.setColours = (to) => { Object.assign(C, to); PH.paint(C); PH.saveColours(C); };
  PH.paint(C);

  /* full: pages use the whole width. Otherwise css/pages.css stops them at 1440px. */
  const wide = () => { try { return localStorage.getItem(WIDTH) === 'full'; } catch (e) { return false; /* storage is off */ } };
  const W = PH.pageWidth = Vue.reactive({ full: wide() });
  const fit = () => document.documentElement.classList.toggle('pg-full', W.full);
  PH.setPageWidth = (full) => { W.full = full; fit(); try { localStorage.setItem(WIDTH, full ? 'full' : 'max'); } catch (e) { /* storage is off */ } };
  fit();

  /* Changed in the other app: in another window, or before coming back to this page */
  const follow = () => { Object.assign(M, read()); Object.assign(C, PH.savedColours()); PH.paint(C); W.full = wide(); fit(); };
  window.addEventListener('storage', (e) => { if (!e.key || [KEY, WIDTH, PH.COLOUR_KEY].includes(e.key)) follow(); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) follow(); });
  PH.menuCls = Vue.computed(() => ['s-' + side.value].concat(PH.MENU_STYLES.filter(({ k }) => M[k]).map(({ k }) => 'm-' + k)));
})();
