/* Small shared components: icons, animated numbers, segmented controls and switches. */
(function () {
  PH.ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    funnel: '<path d="M3 5h18l-7 8.5V19l-4 2v-7.5z"/>',
    chevR: '<path d="M9 6l6 6-6 6"/>',
    chevD: '<path d="M6 9l6 6 6-6"/>',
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

  /* Segmented control (radio group) */
  PH.Seg = {
    props: { modelValue: [String, Boolean], options: Array, label: String },
    emits: ['update:modelValue'],
    template: `<div class="seg" role="radiogroup" :aria-label="label">
<button v-for="o in options" :key="String(o.v)" type="button" role="radio" :aria-checked="modelValue === o.v ? 'true' : 'false'" :class="{on: modelValue === o.v}" @click="$emit('update:modelValue', o.v)">{{ o.l }}</button>
</div>`
  };

  /* Switch */
  PH.Tog = {
    props: { modelValue: Boolean, label: String },
    emits: ['update:modelValue'],
    template: `<label class="tog"><span class="tog-l">{{ label }}</span>
<input type="checkbox" role="switch" :checked="modelValue" @change="$emit('update:modelValue', $event.target.checked)"><span class="tog-t" aria-hidden="true"></span></label>`
  };

  /* Date field: a button that opens a calendar in the top layer, so the accordion never clips it */
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const day = (s) => new Date(s + 'T00:00:00');
  PH.fmtDay = (s) => { const d = day(s); return d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear(); };
  PH.DateField = {
    props: { modelValue: String, id: String, placeholder: String, bad: Boolean, label: String, disabled: Boolean },
    emits: ['update:modelValue'],
    data() { return { cur: this.modelValue || PH.TODAY, isOpen: false, wd: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] }; },
    computed: {
      shown() { return this.modelValue ? PH.fmtDay(this.modelValue) : ''; },
      month() { const d = day(this.cur); return MONTHS[d.getMonth()] + ' ' + d.getFullYear(); },
      days() {
        const c = day(this.cur), y = c.getFullYear(), m = c.getMonth();
        const lead = (new Date(y, m, 1).getDay() + 6) % 7;
        return Array.from({ length: 42 }, (_, i) => {
          const d = new Date(y, m, 1 - lead + i), s = iso(d);
          return { s, n: d.getDate(), out: d.getMonth() !== m, on: s === this.modelValue, now: s === PH.TODAY, label: d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear() };
        });
      }
    },
    mounted() { this.follow = () => { if (this.isOpen) this.place(); }; window.addEventListener('scroll', this.follow, true); window.addEventListener('resize', this.follow); },
    beforeUnmount() { window.removeEventListener('scroll', this.follow, true); window.removeEventListener('resize', this.follow); },
    methods: {
      place() {
        const b = this.$refs.btn.getBoundingClientRect(), p = this.$refs.pop, h = p.offsetHeight || 384;
        const below = b.bottom + 6 + h <= window.innerHeight || b.top < h + 6;
        p.style.top = (below ? b.bottom + 6 : b.top - h - 6) + 'px';
        p.style.left = Math.max(8, Math.min(b.right - 304, window.innerWidth - 312)) + 'px';
      },
      toggled(e) {
        this.isOpen = e.newState === 'open';
        if (!this.isOpen) return;
        this.cur = this.modelValue || PH.TODAY;
        this.place();
        this.focusDay();
      },
      focusDay() { this.$nextTick(() => { const el = this.$refs.pop.querySelector('[tabindex="0"]'); if (el) el.focus({ preventScroll: true }); }); },
      move(days, months) {
        const d = day(this.cur);
        if (months) { const n = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + months); d.setDate(Math.min(n, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); }
        else d.setDate(d.getDate() + days);
        this.cur = iso(d);
      },
      pick(s) { this.$emit('update:modelValue', s); this.$refs.pop.hidePopover(); this.$refs.btn.focus({ preventScroll: true }); },
      key(e) {
        const K = { ArrowLeft: [-1], ArrowRight: [1], ArrowUp: [-7], ArrowDown: [7], PageUp: [0, e.shiftKey ? -12 : -1], PageDown: [0, e.shiftKey ? 12 : 1] }[e.key];
        if (!K) return;
        e.preventDefault();
        this.move(K[0], K[1]);
        this.focusDay();
      }
    },
    template: `<div class="dp">
<button type="button" ref="btn" class="f dp-b" :class="{bad, ph: !modelValue}" :id="id" :disabled="disabled" :aria-invalid="bad ? 'true' : null" aria-haspopup="dialog" :aria-expanded="isOpen ? 'true' : 'false'" :popovertarget="id + '-cal'"><span>{{ shown || placeholder }}</span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg></button>
<div popover="auto" ref="pop" class="cal" :id="id + '-cal'" role="dialog" :aria-label="label" @toggle="toggled" @keydown="key">
<div class="cal-h">
<button type="button" class="cal-n" aria-label="Previous year" @click="move(0, -12)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6l-6 6 6 6M19 6l-6 6 6 6" /></svg></button>
<button type="button" class="cal-n" aria-label="Previous month" @click="move(0, -1)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button>
<b aria-live="polite">{{ month }}</b>
<button type="button" class="cal-n" aria-label="Next month" @click="move(0, 1)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>
<button type="button" class="cal-n" aria-label="Next year" @click="move(0, 12)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6l6 6-6 6M12 6l6 6-6 6" /></svg></button>
</div>
<div class="cal-g"><span v-for="w in wd" :key="w" class="cal-w" aria-hidden="true">{{ w }}</span>
<button v-for="d in days" :key="d.s" type="button" class="cal-d" :class="{out: d.out, on: d.on, now: d.now}" :tabindex="d.s === cur ? 0 : -1" :aria-label="d.label" :aria-pressed="d.on ? 'true' : 'false'" @click="pick(d.s)">{{ d.n }}</button>
</div>
<div v-if="modelValue" class="cal-f"><span>{{ shown }}</span><button type="button" class="lnk" style="padding:4px 2px" @click="pick('')">Clear date</button></div>
</div>
</div>`
  };

  /* Tab stays inside a drawer or dialog while it is open */
  PH.trapTab = function (e) {
    const all = [...this.$el.querySelectorAll('button,input,select,[tabindex="0"]')].filter((x) => !x.disabled && x.offsetParent !== null);
    if (!all.length) return;
    const first = all[0], last = all[all.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  /* The drawer for adding or changing one contact or administrator. d comes from PH.orgVals (V.drawer). */
  PH.PersonDrawer = {
    props: { d: Object },
    components: { InfoTip: PH.InfoTip },
    methods: { trap: PH.trapTab },
    template: `<div class="pd-wrap" @keydown.tab="trap">
<div class="pd-scrim" @mousedown="d.close" @wheel.prevent></div>
<form class="pd" role="dialog" aria-modal="true" aria-labelledby="pd-t" novalidate @submit.prevent="d.save">
<div class="pd-h"><h2 id="pd-t">{{ d.title }}</h2><button type="button" class="pp-x" aria-label="Close" @click="d.close"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div>
<div class="pd-b">
<div aria-live="polite"><p v-if="d.last" class="pd-ok" :key="d.n" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg>{{ d.last }} added</p></div>
<div>
<div class="nm3">
<div><label class="lb" for="pd-f">First name</label><input class="f" id="pd-f" autocomplete="off" :class="{bad: d.badF}" :aria-invalid="d.badF ? 'true' : null" :disabled="d.locked" :value="d.d.f" @input="d.on.f" /></div>
<div><label class="lb" for="pd-m">Middle name</label><input class="f" id="pd-m" autocomplete="off" placeholder="Optional" :disabled="d.locked" :value="d.d.m" @input="d.on.m" /></div>
<div><label class="lb" for="pd-l">Last name</label><input class="f" id="pd-l" autocomplete="off" :class="{bad: d.badL}" :aria-invalid="d.badL ? 'true' : null" :disabled="d.locked" :value="d.d.l" @input="d.on.l" /></div>
</div>
<div v-if="d.e.name" class="ferr" data-fx>{{ d.e.name }}</div>
</div>
<div><div class="lb-r"><label class="lb" for="pd-role">Role</label><info-tip v-if="d.admin" about="administrator roles" :parts="[['Organisation admin', 'Every facility'], ['Facility admin', 'Only the facilities they are given']]"></info-tip></div>
<select class="f" id="pd-role" :class="{ph: !d.d.role, bad: d.e.role}" :aria-invalid="d.e.role ? 'true' : null" :value="d.d.role" @change="d.on.role"><option value="" disabled>Select role</option><option v-for="o in d.roles" :key="o" :value="o">{{ o }}</option></select>
<div v-if="d.e.role" class="ferr" data-fx>{{ d.e.role }}</div></div>
<div><label class="lb" for="pd-phone">Phone</label><input class="f" type="tel" id="pd-phone" placeholder="+91 …" autocomplete="off" :class="{bad: d.e.phone}" :aria-invalid="d.e.phone ? 'true' : null" :disabled="d.locked" :value="d.d.phone" @input="d.on.phone" @change="d.tidyPhone" />
<div v-if="d.e.phone" class="ferr" data-fx>{{ d.e.phone }}</div></div>
<div><label class="lb" for="pd-email">Email</label><input class="f" type="email" id="pd-email" placeholder="name@hospital.com" autocomplete="off" spellcheck="false" :class="{bad: d.e.email}" :aria-invalid="d.e.email ? 'true' : null" :disabled="d.locked" :value="d.d.email" @input="d.on.email" />
<div v-if="d.e.email" class="ferr" data-fx>{{ d.e.email }}</div></div>
<div class="pd-p"><label class="ck"><input type="checkbox" :checked="d.d.primary" :disabled="d.primaryFixed" @change="d.onPrimary" />Primary {{ d.what }}</label><info-tip :about="'the primary ' + d.what" :text="'There is always one primary ' + d.what + '. To change it, make someone else the primary.'"></info-tip></div>
</div>
<div v-if="d.ask" class="pd-foot" role="alert" key="ask" data-fx><b>Discard these details?</b><span class="pd-acts"><button type="button" class="b2" id="pd-keep" @click="d.keep">Keep editing</button><button type="button" class="b1 bad" @click="d.discard">Discard</button></span></div>
<div v-else class="pd-foot" key="save"><button type="button" class="lnk" @click="d.close">Cancel</button><span class="pd-acts"><button v-if="d.saveMore" type="button" class="b2" @click="d.saveMore">Save and add another</button><button type="submit" class="b1">{{ d.isNew ? 'Save ' + d.what : 'Save changes' }}</button></span></div>
</form>
</div>`
  };

  /* A saved contact or administrator */
  PH.PersonCard = {
    props: { r: Object },
    template: `<div class="icard" :id="'row-' + r.id" role="group" :aria-label="r.label" :class="{bad: r.errs.length}" data-fx>
<div class="ic-top"><span class="av" aria-hidden="true">{{ r.initials }}</span>
<div class="ic-id"><b>{{ r.name }}</b><span>{{ r.role }}</span></div>
<span v-if="r.primary" class="pl-key ic-prim"><svg class="ic star-on" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" /></svg>Primary</span>
<div v-if="!r.ro" class="ic-act">
<button v-if="!r.primary" type="button" class="pib" :aria-label="r.starLabel" title="Make primary" @click="r.star"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" /></svg></button>
<button type="button" class="pib" data-edit :aria-label="'Edit ' + r.name" title="Edit" @click="r.edit"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" /></svg></button>
<button v-if="r.remove" type="button" class="pib del" :aria-label="'Remove ' + r.name" title="Remove" @click="r.remove"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" /></svg></button>
</div></div>
<div class="ic-ct"><span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg><span>{{ r.email }}</span></span><span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg><span>{{ r.phone }}</span></span></div>
<div v-if="r.errs.length" class="ic-err"><span><span v-for="x in r.errs" :key="x" class="ferr">{{ x }}</span></span><button v-if="!r.ro" type="button" class="lnk" data-err @click="r.fix">Fix</button></div>
</div>`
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

  /* The whole number, put together from the boxes beside it. Copy shows once it is complete. */
  PH.FullNo = {
    props: { label: String, what: String, text: String, ok: Boolean, tip: String },
    components: { InfoTip: PH.InfoTip, get CopyBtn() { return PH.CopyBtn; } },
    template: `<div><div class="lb-r"><span class="lb">{{ label }}</span><info-tip v-if="tip" :about="'the ' + what" :text="tip"></info-tip><copy-btn v-if="ok" :text="text" :what="what"></copy-btn></div>
<div class="calc mono" :class="{ok}"><span>{{ text }}</span><svg v-if="ok" class="ic draw" viewBox="0 0 24 24" aria-label="Complete" role="img"><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg></div></div>`
  };

  /* Copies a whole value, then says so. A span, so it still works when the form around it is read-only. */
  PH.CopyBtn = {
    props: { text: String, what: String, iconOnly: Boolean },
    template: `<span class="cpy" :class="{done, io: iconOnly}" role="button" tabindex="0" :aria-label="done ? what + ' copied' : 'Copy ' + what" :title="iconOnly ? 'Copy ' + what : null" @click="copy" @keydown.enter.prevent="copy" @keydown.space.prevent="copy"><svg v-if="done" class="ic draw" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg><svg v-else class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg><template v-if="!iconOnly">{{ done ? 'Copied' : 'Copy' }}</template><span v-else-if="done" class="tip" data-fx>Copied</span></span>`,
    setup(props) {
      const done = Vue.ref(false);
      let timer = null;
      const copy = () => PH.copyText(props.text).then((ok) => {
        if (!ok) { PH.toast('Couldn’t copy the ' + props.what + '. Select it and press Ctrl+C.', 'error'); return; }
        done.value = true;
        clearTimeout(timer);
        timer = setTimeout(() => { done.value = false; }, 1600);
      });
      return { done, copy };
    }
  };
})();
