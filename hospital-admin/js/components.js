/* Shared bits, the same as Platform Admin's: icons, count-up, switch and help text. */
(function () {
  window.PH = window.PH || {};
  PH.ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    funnel: '<path d="M3 5h18l-7 8.5V19l-4 2v-7.5z"/>',
    chevR: '<path d="M9 6l6 6-6 6"/>',
    chevD: '<path d="M6 9l6 6 6-6"/>',
    width: '<path d="M4 5v14M20 5v14M8 12h8M10.500 9.500L8 12l2.500 2.500M13.500 9.500L16 12l-2.500 2.500"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    panelShut: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16M16.5 9.5L14 12l2.5 2.5"/>',
    panelOpen: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16M14 9.5l2.5 2.5-2.5 2.5"/>',
    warn: '<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>',
    checkC: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
    xC: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.9-3.5M4 4v4h4M4 13a8 8 0 0 0 14.9 3.5M20 20v-4h-4"/>',
    cloudOff: '<path d="M3 3l18 18M8 8a5 5 0 0 0-1.2 9.8H17M20.5 15.5A4 4 0 0 0 17 10h-.6A6 6 0 0 0 9.5 5.6"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 13h5l1 3h6l1-3h5"/>',
    searchX: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M8.5 8.5l5 5M13.5 8.5l-5 5"/>',
    list: '<path d="M10 6h11M10 12h11M10 18h11M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>',
    form: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    newDoc: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M12 11v6M9 14h6"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>'
  };

  PH.Icon = {
    props: { n: String, size: { type: Number, default: 16 } },
    computed: { html() { return PH.ICONS[this.n] || ''; } },
    template: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" :style="{width: size + \'px\', height: size + \'px\'}" v-html="html"></svg>'
  };

  /* Counts up to a new value, unless motion is reduced */
  PH.CountUp = {
    props: { value: { type: Number, default: 0 } },
    data() { return { shown: 0 }; },
    watch: {
      value: {
        immediate: true,
        handler(to, from) {
          const start = typeof from === 'number' ? from : 0;
          if (PH.store.proto.reduce || start === to) { this.shown = to; return; }
          const t0 = performance.now(), dur = 650;
          cancelAnimationFrame(this.raf);
          const step = (t) => {
            const k = Math.min(1, (t - t0) / dur);
            this.shown = Math.round(start + (to - start) * (1 - Math.pow(1 - k, 3)));
            if (k < 1) this.raf = requestAnimationFrame(step);
          };
          this.raf = requestAnimationFrame(step);
        }
      }
    },
    beforeUnmount() { cancelAnimationFrame(this.raf); },
    template: '<span>{{ shown }}</span>'
  };

  /* Switch */
  PH.Tog = {
    props: { modelValue: Boolean, label: String },
    emits: ['update:modelValue'],
    template: `<label class="tog"><span class="tog-l">{{ label }}</span>
<input type="checkbox" role="switch" :checked="modelValue" @change="$emit('update:modelValue', $event.target.checked)"><span class="tog-t" aria-hidden="true"></span></label>`
  };

  /* Tab stays inside a drawer or dialog while it is open */
  PH.trapTab = function (e) {
    const all = [...this.$el.querySelectorAll('button,input,select,[tabindex="0"]')].filter((x) => !x.disabled && x.offsetParent !== null);
    if (!all.length) return;
    const first = all[0], last = all[all.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  /* Help text behind an info icon. Opens on hover, focus or a tap, and closes with Esc.
     A span, so it still works when the form around it is read-only. parts: [[name, meaning]] */
  let tipN = 0, tipOpen = null;
  PH.InfoTip = {
    props: { about: String, text: String, parts: Array },
    data() { return { id: 'tip-' + (++tipN), open: false }; },
    beforeUnmount() { this.hide(); },
    methods: {
      place() {
        if (!this.$refs.btn) return;
        const b = this.$refs.btn.getBoundingClientRect(), p = this.$refs.pop, w = p.offsetWidth, h = p.offsetHeight, mid = b.left + b.width / 2;
        const left = Math.max(8, Math.min(mid - w / 2, document.documentElement.clientWidth - w - 8)), below = b.top < h + 14;
        p.style.left = left + 'px';
        p.style.top = (below ? b.bottom + 6 : b.top - h - 6) + 'px';
        p.style.setProperty('--ax', mid - left + 'px');
        p.classList.toggle('below', below);
      },
      show() {
        clearTimeout(this.timer);
        if (this.open || !this.$refs.pop) return;
        if (tipOpen) tipOpen.hide();
        tipOpen = this;
        this.open = true;
        this.$refs.pop.showPopover();
        this.place();
        window.addEventListener('scroll', this.place, true);
        window.addEventListener('resize', this.place);
      },
      hide() {
        clearTimeout(this.timer);
        this.pinned = false;
        if (!this.open) return;
        this.open = false;
        if (tipOpen === this) tipOpen = null;
        if (this.$refs.pop) this.$refs.pop.hidePopover();
        window.removeEventListener('scroll', this.place, true);
        window.removeEventListener('resize', this.place);
      },
      leave() { clearTimeout(this.timer); if (!this.pinned) this.timer = setTimeout(this.hide, 140); },
      focus() { if (this.$refs.btn.matches(':focus-visible')) { this.show(); this.pinned = true; } },
      press() { const was = this.pinned; this.show(); this.pinned = !was; },
      esc(e) { if (this.open) { e.stopPropagation(); this.hide(); } }
    },
    template: `<span class="inf" @mouseenter="show" @mouseleave="leave" @click.stop.prevent><span ref="btn" class="inf-b" role="button" tabindex="0" :aria-label="'About ' + about" :aria-describedby="id" @click="press" @focus="focus" @blur="hide" @keydown.enter.prevent.stop="press" @keydown.space.prevent.stop="press" @keydown.esc="esc"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg></span><span ref="pop" popover="manual" class="inf-p" role="tooltip" :id="id">{{ text }}<span v-if="parts" class="inf-l" :class="{gap: text}"><span v-for="x in parts" :key="x[0]"><b>{{ x[0] }}</b><span>{{ x[1] }}</span></span></span></span></span>`
  };

  Object.assign(PH.ICONS, {
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="M5.8 5.8l12.4 12.4"/>',
    lock: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    building: '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M3 21h18M8 7h4M8 11h4M8 15h4"/>',
    cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',
    users: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.7-3.600 3.200-5.500 6.500-5.500s5.800 1.900 6.500 5.500M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.900c1.900.8 3.100 2.500 3.500 5.100"/>',
    grid: '<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>',
    shield: '<path d="M12 3l8 3v5.500c0 4.600-3.200 8-8 9.500-4.800-1.500-8-4.900-8-9.500V6zM8.500 12l2.500 2.500 4.500-5"/>',
    palette: '<path d="M12 3a9 9 0 0 0 0 18c1.300 0 2-.8 2-1.800 0-1.300-1-1.600-1-2.700 0-.9.700-1.500 1.700-1.500H17a4 4 0 0 0 4-4c0-4.500-4-8-9-8z"/><path d="M7.500 12h.01M9.500 7.800h.01M14.500 7.800h.01"/>',
    pin: '<path d="M12 21c4.500-4.700 7-8.200 7-11.200A7 7 0 0 0 5 9.800C5 12.800 7.500 16.300 12 21z"/><circle cx="12" cy="9.800" r="2.500"/>',
    wallet: '<path d="M18 7V5a1 1 0 0 0-1-1H5.500a2 2 0 0 0 0 4H19a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5.500a2 2 0 0 1-2-2V6M16 14h.01"/>',
    heart: '<path d="M12 20S4 15.200 4 9.300A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300C20 15.200 12 20 12 20z"/>',
    mega: '<path d="M4 10v4a1 1 0 0 0 1 1h3l9 4.500v-15L8 9H5a1 1 0 0 0-1 1zM8 15l1.500 5M20 10.500v3"/>',
    steth: '<path d="M6 3.500H4.500v5a4.500 4.500 0 0 0 9 0v-5H12M9 13v2.500a5 5 0 0 0 10 0V13"/><circle cx="19" cy="11" r="2"/>',
    sign: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8.500 16.500c1.200-2.500 2-2.500 2.300-.8.3 1.500 1 1.300 1.700.3.600 1 1.500 1 3 .5"/>'
  });

  /* A coloured icon on a pale tile. "name tone", like "users violet". The tones are in shell.css and never follow the primary colour.
     One meaning, one tone: people violet, appointments blue, waiting amber, facilities cyan, departments orange, arrived or clinical green, money and safety rose. */
  PH.TONES = ['blue', 'violet', 'amber', 'green', 'rose', 'cyan', 'orange'];
  PH.Ico = {
    props: { i: String, size: { type: Number, default: 20 } }, components: { Icon: PH.Icon },
    template: '<span class="ico" :class="\'tn-\' + i.split(\' \')[1]" aria-hidden="true"><icon :n="i.split(\' \')[0]" :size="size"></icon></span>'
  };
  /* The same person or menu always gets the same tone */
  const MENU_TONE = { calendar: 'blue', appointments: 'blue', 'appointments-scheduling': 'blue', patients: 'violet', 'waiting-room': 'amber', 'packages-and-payments': 'rose', 'finance-billing': 'rose', registration: 'violet', 'patient-registration': 'violet', rehabilitation: 'green', approvals: 'amber', 'roles-and-permissions': 'violet' };
  PH.toneOf = (key) => 'tn-' + (MENU_TONE[key] || PH.TONES[[...String(key)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % PH.TONES.length]);
})();
