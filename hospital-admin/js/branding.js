/* Branding: the primary, secondary, header and sidebar colours, the page width and the menu style. The app around the page is the preview.
   The front desk shows the same cards (PH.screens.branding in its js/store.js); js/menu-style.js keeps both apps the same. */
(function () {
  const { computed, ref, reactive, watch, onMounted, onBeforeUnmount } = Vue;

  const toHsv = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: h * 60, s: max ? d / max * 100 : 0, v: max * 100 };
  };
  const toHex = ({ h, s, v }) => {
    const f = (n) => { const k = (n + h / 60) % 6; return Math.round(255 * v / 100 * (1 - s / 100 * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0'); };
    return ('#' + f(5) + f(3) + f(1)).toUpperCase();
  };
  const clamp = (n) => Math.max(0, Math.min(100, n));

  /* The custom picker: a square for shade, a slider for hue, and a hex code */
  PH.ColourPicker = {
    props: { modelValue: String, label: String }, emits: ['update:modelValue'],
    setup(p, { emit }) {
      const c = reactive(toHsv(p.modelValue)), text = ref(p.modelValue), err = ref(''), area = ref(null);
      let mine = p.modelValue;
      watch(() => p.modelValue, (v) => { if (v !== mine) { mine = v; Object.assign(c, toHsv(v)); text.value = v; err.value = ''; } });
      const send = () => { mine = toHex(c); text.value = mine; err.value = ''; emit('update:modelValue', mine); };
      const at = (e) => { const r = area.value.getBoundingClientRect(); c.s = clamp((e.clientX - r.left) / r.width * 100); c.v = clamp(100 - (e.clientY - r.top) / r.height * 100); send(); };
      return {
        c, text, err, area, send,
        down: (e) => { area.value.setPointerCapture(e.pointerId); at(e); },
        move: (e) => { if (area.value.hasPointerCapture(e.pointerId)) at(e); },
        key: (e) => {
          const by = e.shiftKey ? 10 : 2, to = { ArrowLeft: ['s', -by], ArrowRight: ['s', by], ArrowUp: ['v', by], ArrowDown: ['v', -by] }[e.key];
          if (to) { e.preventDefault(); c[to[0]] = clamp(c[to[0]] + to[1]); send(); }
        },
        type: () => {
          let v = text.value.trim().replace(/^#?/, '#');
          if (/^#[0-9a-f]{3}$/i.test(v)) v = v.replace(/[0-9a-f]/gi, '$&$&');
          if (!PH.HEX.test(v)) { err.value = 'Enter a hex code, like #0F766E.'; return; }
          Object.assign(c, toHsv(v)); mine = text.value = v.toUpperCase(); err.value = ''; emit('update:modelValue', mine);
        },
        hue: computed(() => 'hsl(' + c.h + ' 100% 50%)')
      };
    },
    template: `<div class="cp" role="group" :aria-label="label" data-fx>
<div ref="area" class="cp-a" role="slider" tabindex="0" aria-label="Shade, use the arrow keys" :aria-valuenow="Math.round(c.v)" aria-valuemin="0" aria-valuemax="100" :aria-valuetext="'Saturation ' + Math.round(c.s) + '%, brightness ' + Math.round(c.v) + '%'" :style="{backgroundColor: hue}" @pointerdown="down" @pointermove="move" @keydown="key"><i :style="{left: c.s + '%', top: 100 - c.v + '%', background: modelValue}"></i></div>
<div class="cp-r"><input class="cp-h" type="range" min="0" max="359" step="1" aria-label="Hue" v-model.number="c.h" @input="send">
<label class="cp-x"><span class="cp-d" :style="{background: modelValue}"></span><input class="f mono" type="text" aria-label="Hex code" autocomplete="off" spellcheck="false" maxlength="7" v-model="text" :class="{bad: err}" :aria-invalid="err ? 'true' : null" @change="type" @keydown.enter.prevent="type"></label>
<div aria-live="polite"><div v-if="err" class="ferr">{{ err }}</div></div></div></div>`
  };

  PH.BrandingCards = {
    components: { Icon: PH.Icon, Ico: PH.Ico, InfoTip: PH.InfoTip, ColourPicker: PH.ColourPicker },
    setup() {
      const d = PH.colours, open = ref(''), room = ref(true);
      const same = (a, b) => ['p', 'x', 'h', 's'].every((k) => a[k] === b[k]);
      const fresh = computed(() => same(d, PH.NEW_COLOURS()));
      const now = computed(() => { const v = PH.themeVars(d); return { p: v.p, x: v.x, h: v.h, s: v.s }; });
      const white = { l: 'White', c: '#FFFFFF' };
      const rows = computed(() => [
        { k: 'p', l: 'Primary colour', list: PH.SWATCHES.map(([l, c]) => ({ l, c })) },
        { k: 'x', l: 'Secondary colour', auto: now.value.p, ink: PH.themeVars(d)['p-on'], list: PH.SWATCHES.map(([l, c]) => ({ l, c })) },
        { k: 'h', l: 'Header', auto: now.value.p, ink: PH.themeVars(d)['p-on'], list: PH.SWATCHES.map(([l, c]) => ({ l, c })).concat(white) },
        { k: 's', l: 'Sidebar', auto: PH.themeVars({ p: d.p }).s, ink: PH.themeVars({ p: d.p })['s-on'], list: PH.SWATCHES.map(([l, , c]) => ({ l, c })).concat(white) }
      ].map((r) => {
        const hit = d[r.k] && r.list.find((x) => x.c === d[r.k]);
        return Object.assign(r, { own: !!d[r.k] && !hit, name: !d[r.k] ? 'Matches primary' : hit ? hit.l : 'Custom' });
      }));
      /* Is there more than the 1440px beside the menu? If not, both widths look the same here. */
      const fits = () => { const el = document.querySelector('.col'); room.value = !el || el.clientWidth > 1440; };
      let eye;
      onMounted(() => { fits(); eye = new ResizeObserver(fits); eye.observe(document.querySelector('.col')); });
      onBeforeUnmount(() => eye.disconnect());
      return {
        d, open, room, W: PH.pageWidth, setWidth: PH.setPageWidth, fresh, now, rows, M: PH.menuStyle, styles: PH.MENU_STYLES, setStyle: PH.setMenuStyle,
        some: (on) => PH.MENU_STYLES.some(({ k }) => PH.menuStyle[k] === on),
        all: (on) => PH.setMenuStyle(Object.fromEntries(PH.MENU_STYLES.map(({ k }) => [k, on]))),
        pick: (k, c) => PH.setColours({ [k]: c }),
        reset: () => { PH.setColours(PH.NEW_COLOURS()); open.value = ''; }
      };
    },
    template: `<section class="card" aria-labelledby="br-h"><div class="c-h"><ico i="palette rose"></ico><div class="two"><h2 id="br-h">Colours</h2><span>Hospital Admin and Front desk share everything here</span></div><button v-if="!fresh" type="button" class="lnk" style="margin-left:auto" @click="reset">Reset to teal</button></div>
<div v-for="r in rows" :key="r.k" class="cr"><div class="cr-l"><div class="two"><b :id="'cr-' + r.k">{{ r.l }}</b><span :data-now="r.k">{{ r.name }} · <span class="mono">{{ now[r.k] }}</span></span></div><info-tip v-if="r.k === 'x'" about="the secondary colour" text="The line under tabs, progress, the current step, counts, what is chosen, and the avatar on a light header. Buttons and links keep the primary colour."></info-tip></div>
<div class="cr-b"><div class="sws"><div class="sws" role="radiogroup" :aria-labelledby="'cr-' + r.k">
<label v-if="r.auto" class="sw auto" data-l="Match primary"><input type="radio" :name="'sw-' + r.k" aria-label="Match primary" :checked="!d[r.k]" @change="pick(r.k, null)"><span :style="{background: r.auto, color: r.ink}"><icon n="link" :size="16"></icon></span></label>
<label v-for="x in r.list" :key="x.c" class="sw" :class="{white: x.c === '#FFFFFF'}" :data-l="x.l"><input type="radio" :name="'sw-' + r.k" :data-c="x.c" :aria-label="x.l" :checked="d[r.k] === x.c" @change="pick(r.k, x.c)"><span :style="{background: x.c}"><icon n="check" :size="16"></icon></span></label></div>
<button type="button" class="cb" :class="{on: r.own}" :aria-label="'Custom ' + r.l.toLowerCase()" :aria-expanded="open === r.k ? 'true' : 'false'" @click="open = open === r.k ? '' : r.k"><i :style="r.own ? {background: d[r.k]} : null"></i>Custom<icon n="chevD" :size="14" class="chev" :class="{up: open === r.k}"></icon></button></div>
<colour-picker v-if="open === r.k" :model-value="now[r.k]" :label="'Custom ' + r.l.toLowerCase()" @update:model-value="pick(r.k, $event)"></colour-picker></div></div></section>
<section class="card" aria-labelledby="pw-h"><div class="c-h pw"><ico i="width violet"></ico><div class="two"><h2 id="pw-h">Page width</h2><span>{{ room ? 'How far pages stretch on a wide screen' : 'Both look the same at this size. Widen the window to compare.' }}</span></div>
<div class="seg" role="group" aria-labelledby="pw-h"><button type="button" :class="{on: !W.full}" :aria-pressed="W.full ? 'false' : 'true'" @click="setWidth(false)">Max width</button><button type="button" :class="{on: W.full}" :aria-pressed="W.full ? 'true' : 'false'" @click="setWidth(true)">Full width</button></div></div></section>
<section class="card" aria-labelledby="ms-h"><div class="c-h"><ico i="menu blue"></ico><div class="two"><h2 id="ms-h">Menu style</h2><span>Changes to the side menu, one by one</span></div><div class="ms-a"><button v-if="some(false)" type="button" class="lnk" @click="all(true)">Turn all on</button><button v-if="some(true)" type="button" class="lnk" @click="all(false)">Back to normal</button></div></div>
<div class="ms"><label v-for="x in styles" :key="x.k" class="tog"><span class="two"><b>{{ x.l }}</b><span :id="'ms-' + x.k">{{ x.t }}</span></span><input type="checkbox" role="switch" :aria-label="x.l" :aria-describedby="'ms-' + x.k" :checked="M[x.k]" @change="setStyle({[x.k]: $event.target.checked})"><span class="tog-t" aria-hidden="true"></span></label></div></section>`
  };
  PH.BrandingPage = { components: { PageHead: PH.PageHead, BrandingCards: PH.BrandingCards }, template: '<main class="page pg-main"><page-head slug="branding"></page-head><branding-cards></branding-cards></main>' };
})();
