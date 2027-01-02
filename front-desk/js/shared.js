/* Pieces every menu can use. They are registered for the whole app, so a page needs no `components`.
   What each one takes is in README.md. Only the Front desk session edits this file. */
(function () {
  const { computed, ref, watch, nextTick, onMounted, onBeforeUnmount } = Vue;
  const S = PH.store;
  let n = 0;
  const uid = (p) => p + '-' + (++n);

  Object.assign(PH.ICONS, {
    chevL: '<path d="M15 6l-6 6 6 6"/>', arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
    phone: '<path d="M6.500 3.500h3l1.500 4-2 1.500a12 12 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z"/>',
    building: '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M3 21h18M8 7h4M8 11h4M8 15h4"/>',
    week: '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M9.200 10v10.500M14.800 10v10.500"/>',
    undo: '<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
    idCard: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16c.5-1.500 1.600-2.200 3-2.200s2.500.7 3 2.200M14.500 10h4M14.500 14h4"/>'
  });

  const C = PH.shared = {};
  C.Icon = PH.Icon; C.Tog = PH.Tog; C.InfoTip = PH.InfoTip; C.CountUp = PH.CountUp; C.Ico = PH.Ico;

  /* What a page adds to its heading. The shell shows the name and the breadcrumb, as Hospital Admin does; the actions go beside them,
     and a line about the page, its Back and its tabs come right under. */
  C.PageBar = {
    props: { title: String, text: String, back: String, backLabel: { type: String, default: 'Back' } },
    template: `<teleport v-if="$slots.actions" defer to="#ph-a"><slot name="actions"></slot></teleport><div v-if="title || text || back || $slots.default" class="fd-bar"><a v-if="back" class="fd-back" :href="back"><icon n="chevL"></icon>{{ backLabel }}</a><h2 v-if="title">{{ title }}</h2><p v-if="text">{{ text }}</p><slot></slot></div>`
  };

  /* A white card with a heading */
  C.Panel = {
    props: { title: String, note: String, flush: Boolean, ico: String },
    setup: () => ({ id: uid('pn') }),
    template: `<section class="card fd-pn" :class="{flush}" :aria-labelledby="title ? id : null"><div v-if="title" class="fd-pn-h"><ico v-if="ico" :i="ico"></ico><div><h3 :id="id">{{ title }}</h3><p v-if="note">{{ note }}</p></div><slot name="side"></slot></div><div class="fd-pn-b"><slot></slot></div></section>`
  };

  /* Label, help and error around one input: <field label="Mobile" :error="e.mobile" v-slot="f"><input class="f" v-bind="f" v-model="x"></field> */
  C.Field = {
    props: { label: String, hint: String, error: String, optional: Boolean },
    setup: () => ({ id: uid('f') }),
    computed: { bind() { return { id: this.id, 'aria-invalid': this.error ? 'true' : null, 'aria-describedby': this.error ? this.id + '-e' : this.hint ? this.id + '-h' : null, class: { bad: !!this.error } }; } },
    template: `<div class="fd-f"><label class="lb" :for="id">{{ label }}<small v-if="optional"> · optional</small></label><slot v-bind="bind"></slot><p v-if="error" class="ferr" :id="id + '-e'">{{ error }}</p><p v-else-if="hint" class="hn" :id="id + '-h'">{{ hint }}</p></div>`
  };

  /* One choice out of a few, side by side. options: strings, or { v, l, off } */
  C.Seg = {
    props: { modelValue: {}, options: Array, label: String, hideLabel: Boolean, error: String, hint: String, disabled: Boolean, small: Boolean },
    emits: ['update:modelValue'],
    setup: (p) => ({ id: uid('sg'), all: computed(() => p.options.map((o) => (typeof o === 'object' ? o : { v: o, l: o }))) }),
    template: `<fieldset class="fd-sg" :class="{small, bad: error}" :aria-describedby="error ? id + '-e' : hint ? id + '-h' : null" :disabled="disabled"><legend class="lb" :class="{sr: hideLabel}">{{ label }}</legend>
<div class="fd-sg-r"><label v-for="o in all" :key="String(o.v)" :class="{on: modelValue === o.v, off: o.off}"><input type="radio" :name="id" :checked="modelValue === o.v" :disabled="o.off" @change="$emit('update:modelValue', o.v)"><span>{{ o.l }}</span></label></div>
<p v-if="error" class="ferr" :id="id + '-e'">{{ error }}</p><p v-else-if="hint" class="hn" :id="id + '-h'">{{ hint }}</p></fieldset>`
  };

  /* Round choices that wrap. multi: any number, and modelValue is a list. */
  C.Chips = {
    props: { modelValue: {}, options: Array, label: String, hideLabel: Boolean, multi: Boolean, disabled: Boolean },
    emits: ['update:modelValue'],
    setup(p, { emit }) {
      const on = (v) => (p.multi ? (p.modelValue || []).includes(v) : p.modelValue === v);
      return { id: uid('ch'), on, set: (v) => emit('update:modelValue', !p.multi ? v : on(v) ? p.modelValue.filter((x) => x !== v) : (p.modelValue || []).concat(v)) };
    },
    template: `<fieldset class="fd-ch" :disabled="disabled"><legend class="lb" :class="{sr: hideLabel}">{{ label }}</legend><div class="fd-ch-r"><label v-for="o in options" :key="o" :class="{on: on(o)}"><input :type="multi ? 'checkbox' : 'radio'" :name="id" :checked="on(o)" @change="set(o)"><icon v-if="on(o)" n="check" :size="14"></icon>{{ o }}</label><slot></slot></div></fieldset>`
  };

  /* Steps of a form. steps: [{ id, l, done, bad, off }], v-model is the open one. bad: something is missing there, off: can't be opened yet. */
  C.Stepper = {
    props: { steps: Array, modelValue: {}, label: String }, emits: ['update:modelValue'],
    computed: { at() { return this.steps.findIndex((s) => s.id === this.modelValue); } },
    template: `<nav class="fd-st" :aria-label="label"><p class="fd-st-m" aria-hidden="true"><b>{{ steps[at].l }}</b><span>Step {{ at + 1 }} of {{ steps.length }}</span></p><ol><li v-for="(s, i) in steps" :key="s.id" :class="{on: i === at, done: s.done && i !== at, bad: s.bad}"><button type="button" :disabled="s.off" :aria-current="i === at ? 'step' : null" @click="$emit('update:modelValue', s.id)"><span class="fd-st-n" aria-hidden="true"><icon v-if="s.bad" n="alert" :size="16"></icon><icon v-else-if="s.done && i !== at" n="check" :size="15"></icon><template v-else>{{ i + 1 }}</template></span><span class="fd-st-l">{{ s.l }}</span><span class="sr">{{ s.bad ? ', something is missing' : s.done ? ', done' : '' }}</span></button></li></ol></nav>`
  };

  /* What has been filled in so far. rows: [[name, value, small line]], an empty value reads "Not chosen yet". badge: [text, kind] with a kind of ok, pend, grey or ind. */
  C.SummaryCard = {
    props: { title: String, rows: Array, badge: Array, empty: { type: String, default: 'Not chosen yet' } },
    setup: () => ({ id: uid('sm') }),
    template: `<aside class="card fd-sm" :aria-labelledby="id"><div class="fd-sm-h"><h3 :id="id">{{ title }}</h3><span v-if="badge" class="pl" :class="'pl-' + badge[1]" role="status">{{ badge[0] }}</span></div><facts :rows="rows" :empty="empty"></facts><slot></slot></aside>`
  };
  C.Facts = {
    props: { rows: Array, empty: { type: String, default: '–' } },
    template: `<dl class="fd-dl"><div v-for="r in rows" :key="r[0]"><dt>{{ r[0] }}</dt><dd :class="{none: !r[1]}">{{ r[1] || empty }}<small v-if="r[2]">{{ r[2] }}</small></dd></div></dl>`
  };

  /* A message on the page. kind: ok, info or warn. With @close it can be closed. */
  C.Banner = {
    props: { kind: { type: String, default: 'info' }, title: String, onClose: Function },
    computed: { ic() { return { ok: 'checkC', info: 'info', warn: 'warn' }[this.kind]; } },
    template: `<div class="fd-bn" :class="kind" :role="kind === 'ok' ? 'status' : null"><icon :n="ic" :size="20"></icon><div class="fd-bn-b"><b v-if="title">{{ title }}</b><slot></slot></div><slot name="action"></slot><button v-if="onClose" type="button" class="fd-bn-x" aria-label="Close message" @click="onClose"><icon n="x"></icon></button></div>`
  };
  /* The green line after something is saved. It stays until it is closed or the menu changes. opt: { on: menu to show it on, act: { label, run } } */
  PH.flash = (text, opt) => { S.banner = Object.assign({ text, on: S.page }, opt); };

  const TONE = { Confirmed: 'pl-grey', Arrived: 'pl-inv', Completed: 'pl-ok', Cancelled: 'pl-bad', Waiting: 'pl-inv', 'In consultation': 'pl-ok', Seen: 'pl-grey', 'Fee due': 'pl-pend', Required: 'pl-pend', Done: 'pl-ok',
    'In session': 'pl-inv', Called: 'pl-inv', 'Checked in': 'pl-inv', 'Waiting for consultation': 'pl-pend', 'Waiting for therapy': 'pl-pend', 'Not arrived': 'pl-bad', 'No-show': 'pl-bad', Emergency: 'pl-bad', 'Not booked yet': 'pl-pend', Signed: 'pl-ok', Requested: 'pl-pend' };
  C.Pill = { props: { s: String }, setup: () => ({ TONE }), template: '<span class="pl" :class="TONE[s] || \'pl-grey\'">{{ s }}</span>' };

  C.Pager = {
    props: { page: Number, per: { type: Number, default: 20 }, total: Number }, emits: ['update:page'],
    computed: { last() { return Math.max(1, Math.ceil(this.total / this.per)); } },
    template: `<nav v-if="total > per" class="tfoot fd-pg" aria-label="Pages"><span>{{ (page - 1) * per + 1 }}–{{ Math.min(page * per, total) }} of {{ total }}</span><span class="fd-pg-b"><button type="button" class="b2 sm" :disabled="page <= 1" @click="$emit('update:page', page - 1)"><icon n="chevL"></icon>Previous page</button><button type="button" class="b2 sm" :disabled="page >= last" @click="$emit('update:page', page + 1)">Next page<icon n="chevR"></icon></button></span></nav>`
  };

  /* A dialog in the middle, or with `side` a drawer from the right. Show it with v-if inside <transition name="modal"> or "pd" (side).
     Esc, the cross and a click beside it emit close; focus stays inside and goes back afterwards. */
  const open = [];
  C.Sheet = {
    props: { title: String, note: String, side: Boolean, wide: Boolean }, emits: ['close'],
    setup(p, { emit }) {
      const box = ref(null), from = document.activeElement, me = {};
      const key = (e) => {
        if (open[open.length - 1] !== me) return;
        if (e.key === 'Escape') { if (e.target.tagName === 'OPTION') return; e.preventDefault(); e.stopPropagation(); emit('close'); return; }
        if (e.key !== 'Tab') return;
        const all = [...box.value.querySelectorAll('a[href],button,input,select,textarea,[tabindex="0"]')].filter((x) => !x.disabled && x.offsetParent !== null);
        if (!all.length) return;
        const first = all[0], last = all[all.length - 1], inside = box.value.contains(document.activeElement);
        if (e.shiftKey ? document.activeElement === first || !inside : document.activeElement === last || !inside) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      };
      onMounted(() => { open.push(me); document.addEventListener('keydown', key, true); nextTick(() => { const el = box.value && (box.value.querySelector('[data-focus]') || box.value.querySelector('.fd-sh-b input:not(:disabled),.fd-sh-b select,.fd-sh-b textarea') || box.value.querySelector('.fd-sh-f button') || box.value.querySelector('button')); if (el) el.focus({ preventScroll: true }); }); });
      onBeforeUnmount(() => { open.splice(open.indexOf(me), 1); document.removeEventListener('keydown', key, true); if (from && from.isConnected) from.focus({ preventScroll: true }); });
      return { box, id: uid('sh') };
    },
    template: `<div :class="side ? 'pd-wrap' : 'mback fd-mb'" ref="box" @mousedown.self="$emit('close')"><div v-if="side" class="pd-scrim" @mousedown="$emit('close')"></div>
<div :class="[side ? 'pd' : 'modal fd-md', {wide}]" role="dialog" aria-modal="true" :aria-labelledby="id"><div class="fd-sh-h"><div><h2 :id="id">{{ title }}</h2><p v-if="note">{{ note }}</p></div><button type="button" class="pp-x" aria-label="Close" @click="$emit('close')"><icon n="x"></icon></button></div>
<div class="fd-sh-b"><slot></slot></div><div v-if="$slots.foot" class="fd-sh-f"><slot name="foot"></slot></div></div></div>`
  };

  /* A date that can be typed as DD/MM/YYYY or picked from a calendar with a month and a year list. v-model is an ISO day or ''. Put it inside a <field>. */
  C.DateField = {
    inheritAttrs: false,
    props: { modelValue: String, min: { type: String, default: '1906-01-01' }, max: { type: String, default: PH.TODAY }, title: { type: String, default: 'Choose a date' }, disabled: Boolean },
    emits: ['update:modelValue', 'blur'],
    setup(p, { emit }) {
      const show = (iso) => (iso ? iso.split('-').reverse().join('/') : '');
      const text = ref(show(p.modelValue)), pick = ref(false), y = ref(0), m = ref(0);
      const fits = (iso) => iso >= p.min && iso <= p.max;
      watch(() => p.modelValue, (v) => { if (v || !text.value || text.value.length === 10) text.value = show(v); });
      const type = (e) => {
        let d = e.target.value.replace(/[^\d/]/g, '');
        if (!d.includes('/') || /^\d{2}\/\d{3,}$/.test(d)) { d = d.replace(/\D/g, ''); d = [d.slice(0, 2), d.slice(2, 4), d.slice(4, 8)].filter(Boolean).join('/'); }
        text.value = e.target.value = d.slice(0, 10);
        const [a, b, c] = d.split('/').map(Number), iso = c > 999 ? PH.isoDay(c, b - 1, a) : '';
        emit('update:modelValue', iso && +iso.slice(8) === a && +iso.slice(5, 7) === b && fits(iso) ? iso : '');
      };
      const cells = computed(() => { const first = PH.isoDay(y.value, m.value, 1), lead = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(PH.weekday(first)); return Array.from({ length: 42 }, (_, i) => PH.addDays(first, i - lead)); });
      const month = computed(() => PH.isoDay(y.value, m.value, 1).slice(0, 7));
      const years = computed(() => { const a = []; for (let i = +p.max.slice(0, 4); i >= +p.min.slice(0, 4); i--) a.push(i); return a; });
      const openIt = () => { const at = p.modelValue || p.max; y.value = +at.slice(0, 4); m.value = +at.slice(5, 7) - 1; pick.value = true; };
      const step = (by) => { const to = PH.isoDay(y.value, m.value + by, 1); y.value = +to.slice(0, 4); m.value = +to.slice(5, 7) - 1; };
      const choose = (iso) => { emit('update:modelValue', iso); text.value = show(iso); pick.value = false; };
      return { text, type, pick, openIt, y, m, cells, month, years, step, choose, fits, months: PH.MONTHS, full: PH.dayFull };
    },
    template: `<span class="fd-df"><input class="f" v-bind="$attrs" type="text" inputmode="numeric" placeholder="DD/MM/YYYY" autocomplete="off" :value="text" :disabled="disabled" @input="type" @blur="$emit('blur')"><button type="button" class="fd-df-b" :disabled="disabled" :aria-label="title + ', open calendar'" @click="openIt"><icon n="cal" :size="18"></icon></button>
<teleport defer to="#layer"><transition name="modal"><sheet v-if="pick" :title="title" @close="pick = false"><div class="fd-cal"><div class="fd-cal-h"><button type="button" class="ib" aria-label="Previous month" @click="step(-1)"><icon n="chevL"></icon></button><select class="sel" v-model="m" aria-label="Month"><option v-for="(x, i) in months" :key="x" :value="i">{{ x }}</option></select><select class="sel" v-model="y" aria-label="Year" data-focus><option v-for="x in years" :key="x" :value="x">{{ x }}</option></select><button type="button" class="ib" aria-label="Next month" @click="step(1)"><icon n="chevR"></icon></button></div>
<div class="fd-cal-g"><span v-for="d in ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']" :key="d" aria-hidden="true">{{ d }}</span><button v-for="c in cells" :key="c" type="button" :class="{out: c.slice(0, 7) !== month, on: c === modelValue}" :disabled="!fits(c)" :aria-label="full(c)" :aria-pressed="c === modelValue ? 'true' : 'false'" @click="choose(c)">{{ +c.slice(8) }}</button></div></div></sheet></transition></teleport></span>`
  };

  /* Who the patient will see. v-model is a doctor's id or 'any'. */
  C.ClinicianPick = {
    props: { modelValue: {}, label: { type: String, default: 'Who will the patient see?' } }, emits: ['update:modelValue'],
    setup: () => ({
      id: uid('cl'), day: PH.day, first: computed(PH.firstFree),
      docs: computed(() => PH.DOCTORS.filter((d) => d.books).map((d) => ({ d, next: PH.nextFree(d.id) })))
    }),
    template: `<fieldset class="fd-cl"><legend class="sr">{{ label }}</legend>
<label class="fd-pk" :class="{on: modelValue === 'any'}"><input type="radio" :name="id" :checked="modelValue === 'any'" @change="$emit('update:modelValue', 'any')"><span class="fd-pk-b"><b>Any available consultant</b><span v-if="first">{{ first.doctor.name }} is free first · {{ day(first.date) }} {{ first.time }}</span></span></label>
<label v-for="x in docs" :key="x.d.id" class="fd-pk" :class="{on: modelValue === x.d.id, off: !x.next}"><input type="radio" :name="id" :checked="modelValue === x.d.id" :disabled="!x.next" @change="$emit('update:modelValue', x.d.id)"><span class="fd-pk-b"><b>{{ x.d.name }}</b><span v-if="x.d.field">{{ x.d.field }} · {{ x.d.room }}</span>
<span class="fd-pk-t"><span class="pl" :class="x.next ? 'pl-ok' : 'pl-grey'">{{ x.next ? 'Next ' + day(x.next.date) + ' ' + x.next.time : 'Not available this week' }}</span><span class="pl pl-ind">{{ x.d.waiting }} waiting</span></span><span v-if="x.d.note" class="fd-pk-n">{{ x.d.note }}</span></span></label></fieldset>`
  };

  /* Day and time of a consultation: the seven days that can be booked, then the free times of the chosen one. v-model:date, v-model:time, doctor: an id or 'any'. */
  C.TimePick = {
    props: { doctor: String, date: String, time: String, min: { type: Number, default: 30 } }, emits: ['update:date', 'update:time'],
    setup(p, { emit }) {
      const days = computed(() => PH.BOOK_DAYS.map((d) => ({ d, n: PH.freeTimes(p.doctor, d, p.min).length })));
      const times = computed(() => (p.date ? PH.freeTimes(p.doctor, p.date, p.min) : []));
      const parts = computed(() => [['Morning', 0, 720], ['Afternoon', 720, 1020], ['Evening', 1020, 1440]].map(([l, a, z]) => ({ l, t: times.value.filter((t) => PH.mins(t) >= a && PH.mins(t) < z) })).filter((x) => x.t.length));
      const setDay = (d) => { emit('update:date', d); if (p.time && !PH.freeTimes(p.doctor, d, p.min).includes(p.time)) emit('update:time', ''); };
      onMounted(() => { if (!p.date) { const x = days.value.find((d) => d.n); if (x) emit('update:date', x.d); } });
      return { id: uid('tm'), days, parts, setDay, full: PH.dayFull, day: PH.day, wd: PH.weekday, mon: (d) => PH.MONTHS[+d.slice(5, 7) - 1].slice(0, 3) };
    },
    template: `<div class="fd-tm"><fieldset><legend class="lb">Day</legend><div class="fd-dy"><label v-for="x in days" :key="x.d" :class="{on: date === x.d, off: !x.n}"><input type="radio" :name="id + 'd'" :checked="date === x.d" :disabled="!x.n" :aria-label="full(x.d) + ', ' + x.n + ' free'" @change="setDay(x.d)"><span aria-hidden="true">{{ day(x.d) === 'Today' ? 'Today' : wd(x.d) }}</span><b aria-hidden="true">{{ +x.d.slice(8) }} {{ mon(x.d) }}</b><small aria-hidden="true">{{ x.n }} free</small></label></div></fieldset>
<fieldset v-if="parts.length"><legend class="lb">Free times on {{ full(date) }}</legend><div v-for="g in parts" :key="g.l" class="fd-sl"><span>{{ g.l }}</span><div><label v-for="t in g.t" :key="t" :class="{on: time === t}"><input type="radio" :name="id + 't'" :checked="time === t" @change="$emit('update:time', t)">{{ t }}</label></div></div></fieldset></div>`
  };

  /* A menu without a page yet */
  C.SoonPage = {
    props: { slug: String }, setup: (p) => ({ it: PH.menu(p.slug), toneOf: PH.toneOf }),
    template: `<section class="card state"><span class="state-ic" :class="toneOf(slug)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:22px;height:22px" v-html="it.i"></svg></span><h3>This screen isn’t designed yet</h3></section>`
  };
  C.LoadingPage = { template: `<section class="card fd-ld" role="status"><span class="sr">Loading</span><div v-for="i in 6" :key="i" aria-hidden="true"><span class="sk"></span><div><span class="sk"></span><span class="sk" style="width:40%"></span></div></div></section>` };
  C.ErrorPage = {
    props: { slug: String }, setup: (p) => ({ name: PH.menu(p.slug).l, again: () => PH.setScenario('day') }),
    template: `<section class="card state" role="alert"><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>{{ name }} couldn’t load</h3><button type="button" class="b1" style="margin-top:8px" @click="again">Try again</button></section>`
  };
})();
