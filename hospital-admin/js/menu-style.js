/* The side menu's look: six changes to the normal menu, each switched on or off under Branding. All are off at first.
   Both apps load this, and the choice is kept in the browser, so a menu looks the same in both. */
(function () {
  const KEY = 'ph-hospital-menu';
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
  /* The other app, open in another window, follows at once */
  window.addEventListener('storage', (e) => { if (e.key === KEY) Object.assign(M, read()); });

  /* dark, mid or white: what the coloured icons stand on */
  const side = Vue.ref(''), paint = PH.paint;
  PH.paint = (pick) => { paint(pick); side.value = PH.themeVars(pick)['s-k']; };
  PH.paint(PH.savedColours());
  PH.menuCls = Vue.computed(() => ['s-' + side.value].concat(PH.MENU_STYLES.filter(({ k }) => M[k]).map(({ k }) => 'm-' + k)));
})();
