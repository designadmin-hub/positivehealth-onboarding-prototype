/* Shared by every onboarding step: the page around it, how its sections save, and the details one step passes to the next. */
(function () {
  /* The six steps, in order. Each step's own file adds its scenarios, starting values and screen with PH.defineStep. */
  PH.STEPS = [
    { id: 'organisation', name: 'Organisation' },
    { id: 'facilities', name: 'Facilities' },
    { id: 'modules', name: 'Modules' },
    { id: 'plan', name: 'Plan and billing' },
    { id: 'kyc', name: 'KYC' },
    { id: 'review', name: 'Final review' }
  ];
  PH.stepOf = (id) => PH.STEPS.find((s) => s.id === id) || PH.STEPS[0];
  PH.defineStep = (id, o) => Object.assign(PH.stepOf(id), o);
  PH.stepHash = (rid, id) => '#/onboarding/' + rid + '/' + id;
  /* How far this provider is with a step: done, progress, overdue, blocked, todo… */
  PH.stageOf = (p, id) => p.stages[PH.STEPS.findIndex((s) => s.id === id)][0];
  /* The step the list's "Next step" column names */
  PH.nextStepOf = (p) => (p.next && p.next.create ? 'review' : (PH.STEPS.find((s) => p.next && s.name === p.next.label) || PH.STEPS[0]).id);

  const trim = (x) => String(x || '').trim();
  PH.inr = (n) => '₹' + Math.round(n || 0).toLocaleString('en-IN');
  PH.addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return isoDay(d); };
  PH.addYears = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setFullYear(d.getFullYear() + n); return isoDay(d); };
  const isoDay = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  PH.emailOk = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trim(s));
  PH.stateOfCity = (c) => (PH.CITIES.find((x) => x[0] === c) || ['', ''])[1];
  PH.gstCode = (state) => (PH.GST_STATES.find((s) => s[1].toLowerCase() === trim(state).toLowerCase()) || [''])[0];

  /* ---------- What earlier steps already know ----------
     A step that was opened passes on exactly what it holds now. One that wasn't opened counts as complete, so any step can be shown on its own. */
  const stepState = (id, done) => {
    const O = PH.store.org;
    if (O.step === id) return O.state;
    return O.kept[id] ? O.kept[id].state : PH.stepOf(id).preset(done || 'complete', O.provider);
  };
  PH.facts = function () {
    const O = PH.store.org, s = stepState('organisation'), p = PH.orgSource(O.provider, s.filled);
    const v = Object.assign({}, s.base, s.v), kind = { pvt: 'cin', pub: 'cin', llp: 'llpin', trust: 'reg' }[s.entity];
    const pan = v.panA + v.panB + v.panC, panOk = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan), code = v.gstState || PH.gstCode(v.state);
    const idv = (kind && s.idp[kind]) || [];
    const contact = s.ppl.c.find((r) => r.id === s.ppl.pc) || null;
    const person = (r) => ({ name: [r.f, r.m, r.l].map(trim).filter(Boolean).join(' '), role: r.role, email: r.email });
    return {
      p, name: trim(v.orgName) || (p.isNew ? 'New provider' : p.name), legal: trim(v.legalName), entity: s.entity,
      pan: panOk ? pan : '', gst: s.gst, gstin: s.gst === 'reg' && panOk && code && v.gstEnt && v.gstChk ? code + pan + v.gstEnt + 'Z' + v.gstChk : '',
      code, state: v.state, city: v.city, addr: [v.addr1, v.addr2, v.city, [v.state, v.pin].filter(Boolean).join(' ')].map(trim).filter(Boolean).join(', '),
      idno: kind === 'llpin' ? idv.filter(Boolean).join('-') : idv.join(''), ce: s.ce, acc: s.acc.slice(), certs: s.certs,
      contact: contact && person(contact), golive: (PH.reviewState() || {}).golive || p.golive || '2027-01-14', domain: p.domain
    };
  };
  PH.facilityNames = () => stepState('facilities').list.map((f, i) => trim(f.name) || 'Facility ' + (i + 1));
  PH.planState = () => stepState('plan');
  /* Final review, if it was opened for this provider: where the approval is, the go-live date and the reviewer */
  PH.reviewState = () => { const O = PH.store.org; return O.step === 'review' && O.state.rv ? O.state : O.kept.review ? O.kept.review.state : null; };
  /* What a step holds, for Final review: whether it is finished, the few facts for its card, and everything for the drawer.
     Each step describes itself with page() (its values, as on its own screen) and recap(). */
  PH.stepView = (id) => {
    const O = PH.store.org, d = PH.stepOf(id), st = stepState(id), V = d.page({ state: st, provider: O.provider, rid: PH.store.route.id, set() {}, put() {} });
    return Object.assign({ id, name: d.name, done: V.canContinue, left: V.leftText }, d.recap(st, V));
  };

  /* ---------- One step's hold on its state ----------
     The state is read once, when the page opens, so a page that is fading out keeps its own values.
     set() changes how the page looks, put() changes an answer and saves it. */
  PH.stepSelf = function () {
    const org = PH.store.org, state = org.state;
    return {
      state, provider: org.provider, rid: PH.store.route.id,
      set: (o) => { Object.assign(state, o); },
      put: (o) => { Object.assign(state, o); PH.autosave(); }
    };
  };
  /* What every step's state starts with */
  PH.stepBase = (o) => Object.assign({ open: null, shut: {}, confirmed: {}, tried: {}, tries: {}, drawer: null, ro: false }, o);

  /* ---------- Sections ----------
     c.order   section ids, which are also the ids on the page
     c.names   what each is called
     c.errs    how many things are wrong or missing in each
     c.sums    one line about each, shown once it is complete
     c.next    the step that follows */
  PH.sections = function (me, c) {
    const st = me.state, org = PH.store.org;
    const conf = st.confirmed, tried = st.tried, tries = st.tries;
    const isOpen = (k) => (st.open === 'all' ? !st.shut[k] : st.open === k);
    const done = {};
    c.order.forEach((k) => { done[k] = !!conf[k] && !c.errs[k]; });
    const todo = c.order.filter((k) => !done[k]);
    const nextAfter = (k, d) => { const i = c.order.indexOf(k); return c.order.slice(i + 1).concat(c.order.slice(0, i)).find((x) => !d[x]) || null; };
    const attempt = (k) => me.set({ tried: Object.assign({}, tried, { [k]: true }), tries: Object.assign({}, tries, { [k]: (tries[k] || 0) + 1 }) });
    const save = (k) => () => {
      if (c.errs[k]) { attempt(k); PH.showFirstError(k); return; }
      if (org.saveMode !== 'auto') { PH.saveNow(k, '', 'Couldn’t save ' + c.names[k] + '. Your changes are kept on this device.'); return; }
      const d = Object.assign({}, done, { [k]: true }), nk = nextAfter(k, d);
      me.put({ confirmed: Object.assign({}, conf, { [k]: true }) });
      if (nk) { PH.scrollToSection(nk, c.order.indexOf(nk) < c.order.indexOf(k)); return; }
      me.set({ open: null, shut: {} });
      org.ready = true;
      setTimeout(() => { org.ready = false; }, 2600);
      PH.toast(c.doneText + ' Continue to ' + c.next + ' when you’re ready.', 'success');
    };
    const sec = {};
    c.order.forEach((k) => {
      const nk = nextAfter(k, done), last = k === c.order[c.order.length - 1], goesOn = !!nk && !last;
      const seen = !!tried[k] || !!conf[k], n = seen ? c.errs[k] : 0;
      sec[k] = {
        id: k, open: isOpen(k), done: done[k], seen,
        status: done[k] ? { t: 'Complete', cls: 'pl-ok' } : n ? { t: 'Needs fixing', cls: 'pl-bad' } : { t: c.errs[k] ? c.errs[k] + ' to fill' : 'Ready to save', cls: 'pl-fill' },
        toggle: () => (st.open === 'all' ? me.set({ shut: Object.assign({}, st.shut, { [k]: !st.shut[k] }) }) : me.set({ open: st.open === k ? null : k })),
        showSum: !isOpen(k) && done[k], summary: c.sums[k],
        cta: goesOn ? 'Save and continue' : 'Save', arrow: goesOn, cancel: null, skip: null,
        hint: goesOn ? 'Saves this section and opens ' + c.names[nk] + '.' : '',
        errCount: n, errText: n === 1 ? '1 thing to fix before you continue' : n + ' things to fix before you continue',
        tryN: tries[k] || 0, save: save(k), busy: org.saveBy === k
      };
    });
    return {
      sec, done, todo,
      left: todo.length ? todo.length + (todo.length === 1 ? ' section' : ' sections') + ' left to fill' : 'All sections complete',
      /* Continue stops at the first section that isn't finished */
      check: () => {
        if (!todo.length) return true;
        attempt(todo[0]);
        PH.toast('Finish ' + c.names[todo[0]] + ' to continue.', 'warn');
        PH.scrollToSection(todo[0], true);
        return false;
      }
    };
  };
  PH.showFirstError = (k) => Vue.nextTick(() => {
    const box = document.getElementById(k), el = box && (box.querySelector('[aria-invalid="true"], [data-err], .ferr'));
    if (!el) return;
    if (PH.holdHeader) PH.holdHeader();
    el.scrollIntoView({ behavior: PH.store.proto.reduce ? 'auto' : 'smooth', block: 'center' });
    if (/^(INPUT|SELECT|BUTTON)$/.test(el.tagName)) el.focus({ preventScroll: true });
  });

  /* Ask before doing something. o: title, body (a list of lines), confirm, busyLabel, ms, fails() (an error to show, if any), done(). */
  PH.confirm = function (o) {
    const ui = PH.store.ui, m = Vue.reactive({
      title: o.title, body: o.body, confirm: o.confirm, busyLabel: o.busyLabel, busy: false, error: null,
      onConfirm: () => {
        m.busy = true; m.error = null;
        setTimeout(() => {
          m.busy = false;
          m.error = (o.fails && o.fails()) || null;
          if (m.error) return;
          if (ui.modal === m) ui.modal = null;
          o.done();
        }, PH.delay(o.ms || 900));
      }
    });
    ui.modal = m;
  };
  /* Used by the list and by Final review, once a provider is approved */
  PH.askCreate = (o) => PH.confirm({
    title: 'Create ' + o.name + '?',
    body: ['Final review passed on ' + o.passed + '. Creating the provider sets up ' + o.host + ' and invites its ' + o.admins + (o.admins === 1 ? ' administrator.' : ' administrators.'), 'This can’t be undone, but the go-live date can still change.'],
    confirm: 'Create provider', busyLabel: 'Creating…', ms: 1300,
    fails: () => PH.store.list.createFails && 'Couldn’t create the provider. The workspace service didn’t respond, so nothing was set up. Try again.',
    done: () => { PH.toast(o.name + ' created. ' + (o.admins === 1 ? 'Invitation sent to 1 administrator.' : 'Invitations sent to ' + o.admins + ' administrators.'), 'success'); o.done(); }
  });

  /* ---------- The page around a step ----------
     c.step, c.title, c.left (text in the bottom bar), c.can (is Continue ready), c.check (runs before moving on; false stops it) */
  /* What a locked step says about itself. It follows Final review once that was opened. */
  const lockInfo = () => {
    const r = PH.reviewState(), on = r && r.on ? PH.fmtDate(r.on) : 'Mon 30 Nov';
    if (r && r.rv === 'created') return { long: 'Provider created on ' + PH.fmtDate(r.madeOn), short: 'Created ' + PH.fmtDate(r.madeOn), tip: 'This step is read-only, because the provider now exists.', fixed: true };
    if (r && r.rv === 'approved') return { long: 'Approved in final review on ' + PH.fmtDate(r.okOn), short: 'Approved ' + PH.fmtDate(r.okOn), tip: 'This step is read-only. If you reopen it, the provider has to be reviewed again.' };
    return { long: 'Submitted for final review on ' + on, short: 'Submitted ' + on, tip: 'This step is read-only. Reopen it to make changes; the reviewer is told.' };
  };
  /* Final review also gives: c.cont and c.go (what the main button says and does), c.busy, c.acts (other buttons instead) and c.saved (instead of the time of the last save). */
  PH.shell = function (me, c) {
    const org = PH.store.org, st = me.state, i = PH.STEPS.findIndex((s) => s.id === c.step), next = PH.STEPS[i + 1], prev = PH.STEPS[i - 1];
    const goTo = (id) => PH.go(PH.stepHash(me.rid, id)), lock = st.ro ? lockInfo() : null;
    return {
      p: me.provider, title: c.title, stepN: i + 1, readOnly: !!st.ro, flash: org.flash, ready: org.ready,
      steps: PH.STEPS.map((s, k) => ({ name: s.name, n: k + 1, current: k === i, go: () => (k === i ? window.scrollTo({ top: 0, behavior: PH.store.proto.reduce ? 'auto' : 'smooth' }) : goTo(s.id)) })),
      save: org.save, savedAt: org.savedAt, draftBusy: org.saveBy === 'draft', retrying: org.saveBy === 'retry',
      leftText: c.left, canContinue: c.can, contLabel: c.cont || 'Continue to ' + next.name, contArrow: !!next, contBusy: c.busy || '', acts: c.acts || null, lock, savedText: lock ? lock.short : c.saved || '',
      back: prev ? () => goTo(prev.id) : null, backLabel: prev ? 'Back to ' + prev.name : '',
      cont: () => {
        if (!c.check()) return;
        if (org.save === 'failed') { PH.toast('Your last changes aren’t saved. Try again, then continue.', 'error'); return; }
        if (org.saveMode === 'saving' && org.save !== 'saved') { PH.toast('Your changes are still being saved. Continue once that’s done.', 'warn'); return; }
        if (c.go) c.go(); else goTo(next.id);
      },
      saveDraft: () => PH.saveNow('draft', 'Draft saved.', 'Couldn’t save the draft. Check your connection.'),
      retrySave: () => PH.saveNow('retry', 'All changes saved.', 'Still couldn’t save. Check your connection.'),
      reopen: () => { me.set({ ro: false }); PH.toast('Step reopened. ' + ((PH.reviewState() || {}).rev || 'Meghna Pillai') + ', the reviewer, has been told.', 'info'); PH.pullBackReview(); },
      backToList: () => PH.go('#/onboarding')
    };
  };

  /* Title, breadcrumb, stepper and the bar at the bottom. v comes from PH.shell. */
  PH.StepShell = {
    props: { v: Object, about: String, plain: Boolean },
    components: { InfoTip: PH.InfoTip },
    template: `<main class="page org" style="padding:20px 28px 28px;display:flex;flex-direction:column;gap:18px;box-sizing:border-box;width:100%">
<div style="min-width:0">
<div class="h1-r"><h1 class="h1 h1-id">{{ v.title }}<span class="mono">{{ v.p.id }}</span></h1><info-tip v-if="about" about="this step" :text="about"></info-tip></div>
<nav aria-label="Breadcrumb" class="crumbs"><ol><li>Healthcare Providers</li>
<li><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg><a href="#/onboarding">Provider onboarding</a></li>
<li><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg><span aria-current="page" style="color:#3A3F5C">{{ v.title }}</span></li></ol></nav>
</div>
<nav class="card stepper" aria-label="Onboarding steps">
<ol>
<li v-for="s in v.steps" :key="s.name" :class="{cur: s.current}">
<button type="button" class="stp" :title="s.name" :aria-label="'Step ' + s.n + ' of 6: ' + s.name" :aria-current="s.current ? 'step' : null" @click="s.go"><span class="stp-n">{{ s.n }}</span><span class="stp-l">{{ s.name }}</span></button>
</li>
</ol>
</nav>
<div style="display:flex;flex-direction:column;gap:16px;min-width:0">
<div v-if="v.readOnly" data-fx class="ro-banner"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
<div style="flex:1 1 260px;min-width:0;display:flex;align-items:center;gap:6px"><b style="color:#1B1F3B">{{ v.lock.long }}</b><info-tip about="the submitted step" :text="v.lock.tip"></info-tip></div>
<button v-if="!v.lock.fixed" type="button" class="b2" @click="v.reopen">Reopen step</button>
</div>
<slot></slot>
<div v-if="!plain" class="card sbar">
<div v-if="!v.readOnly && (v.save === 'failed' || v.retrying)" class="sv bad" role="alert" data-fx><span v-if="v.retrying" class="spin"></span><svg v-else class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5h.01" /></svg>
<span>{{ v.retrying ? 'Trying to save again…' : 'Your last changes aren’t saved. They’re kept on this device.' }}</span><button v-if="!v.retrying" type="button" @click="v.retrySave">Try again</button></div>
<div v-else-if="!v.readOnly && v.save === 'stuck'" class="sv wait" role="alert" data-fx><span class="spin"></span><span>Still saving. This is taking longer than usual, so keep this page open.</span></div>
<div class="sbar-l">
<button v-if="v.back" type="button" class="b2 sbar-b" :aria-label="v.backLabel" @click="v.back"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>Back</button>
<b style="color:#1B1F3B">Step {{ v.stepN }} of 6</b><span aria-hidden="true">·</span>
<span class="save" aria-live="polite">
<span v-if="v.savedText" :key="v.savedText" data-fx>{{ v.savedText }}</span>
<template v-else-if="v.save === 'saving' || v.save === 'stuck'"><span class="pulse" aria-hidden="true"></span>Saving…</template>
<span v-else-if="v.save === 'failed'" style="color:#B42318;font-weight:600">Not saved since {{ v.savedAt }}</span>
<template v-else><span :key="v.savedAt" data-fx>Saved at {{ v.savedAt }}</span></template>
</span><span aria-hidden="true">·</span><span :key="v.leftText" data-fx>{{ v.leftText }}</span>
</div>
<div style="display:flex;gap:10px;flex-wrap:wrap">
<button v-if="v.readOnly" type="button" class="b1" @click="v.backToList">Back to provider list</button>
<template v-else-if="v.acts"><button v-for="a in v.acts" :key="a.l" type="button" :class="a.soft ? 'b2' : 'b1'" :disabled="a.off" @click="a.go">{{ a.l }}</button></template>
<template v-else>
<button type="button" class="b2" :disabled="v.draftBusy" @click="v.saveDraft"><span v-if="v.draftBusy" class="spin spin-d"></span>{{ v.draftBusy ? 'Saving…' : 'Save draft' }}</button>
<button type="button" class="b1" :class="{dim: !v.canContinue, ready: v.ready}" :disabled="!!v.contBusy" @click="v.cont"><span v-if="v.contBusy" class="spin"></span>{{ v.contBusy || v.contLabel }}<svg v-if="v.contArrow" class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
</template>
</div>
</div>
</div>
<slot name="over"></slot>
</main>`
  };

  /* Section header: number (or a tick when complete), title, a summary once complete, status and chevron */
  PH.SecHead = {
    props: { s: Object, n: Number, title: String, desc: String, hid: String },
    components: { InfoTip: PH.InfoTip },
    template: `<div class="sec-h" @click="s.toggle">
<div class="sec-hx">
<span class="sec-n" :class="{ok: s.done}"><svg v-if="s.done" class="ic draw" viewBox="0 0 24 24" aria-hidden="true" style="width:15px;height:15px;stroke-width:2.8"><path d="M5 12l5 5 9-10" /></svg><template v-else>{{ n }}</template></span>
<h2 :id="hid" class="sec-t"><button type="button" class="sec-btn" :title="desc ? null : title" :aria-expanded="s.open ? 'true' : 'false'" :aria-controls="'b-' + s.id">{{ title }}</button></h2>
<info-tip v-if="desc" :about="title" :text="desc + '.'"></info-tip>
</div>
<p class="sec-d"><span v-if="s.showSum" data-fx>{{ s.summary }}</span></p>
<span class="pl" :class="s.status.cls" :key="s.status.t" data-fx>{{ s.status.t }}</span>
<svg class="ic chev-s" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
</div>`
  };

  /* Section footer: what's left to fix, and the Save and continue button */
  PH.SecFoot = {
    props: { s: Object },
    components: { InfoTip: PH.InfoTip },
    template: `<div class="sec-foot">
<div aria-live="polite" style="flex:1 1 220px;min-width:0">
<span v-if="s.errCount" class="sec-err" :key="'e' + s.tryN" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5h.01" /></svg>{{ s.errText }}</span>
</div>
<div class="sec-acts">
<info-tip v-if="s.hint" about="saving this section" :text="s.hint"></info-tip>
<button v-if="s.cancel" type="button" class="b2" @click="s.cancel">Cancel</button>
<button v-if="s.skip" type="button" class="b2" @click="s.skip">Skip for now</button>
<button type="button" class="b1" :class="{shake: s.tryN && s.errCount}" :key="'b' + s.tryN" @click="s.save" :disabled="s.busy"><span v-if="s.busy" class="spin"></span>{{ s.busy ? 'Saving…' : s.cta }}<svg v-if="s.arrow && !s.busy" class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
</div>
</div>`
  };

  /* A whole section: header, the part that folds, and the footer. Put a "foot" slot in to replace the footer. */
  PH.SecCard = {
    props: { s: Object, n: Number, title: String, desc: String, ro: Boolean, flash: String },
    components: { SecHead: PH.SecHead, SecFoot: PH.SecFoot },
    template: `<section :id="s.id" class="card sec" :class="{flash: flash === s.id, open: s.open}" :aria-labelledby="s.id + '-h'">
<sec-head :s="s" :n="n" :title="title" :desc="desc" :hid="s.id + '-h'"></sec-head>
<div class="clps" :id="'b-' + s.id" :class="{closed: !s.open}" :inert="!s.open ? '' : null">
<fieldset class="clps-in" :disabled="ro">
<div class="sb"><slot></slot></div>
<slot name="foot"><sec-foot v-if="!ro" :s="s"></sec-foot></slot>
</fieldset>
</div>
</section>`
  };

  /* ---------- Fields used by more than one step ---------- */

  /* Pick one of a few short options, in a box the height of a field */
  let pickN = 0;
  PH.Pick = {
    props: { modelValue: [String, Number], options: Array, label: String, id: String },
    emits: ['update:modelValue'],
    data() { return { name: 'pick-' + (++pickN) }; },
    template: `<div class="pick" role="radiogroup" :aria-label="label">
<label v-for="(o, i) in options" :key="o.v"><input type="radio" :id="i ? null : id" :name="name" :checked="modelValue === o.v" @change="$emit('update:modelValue', o.v)" /><span>{{ o.l }}</span></label>
</div>`
  };

  /* An amount in rupees. Commas show once you leave the field. */
  PH.MoneyField = {
    props: { modelValue: [String, Number], id: String, bad: Boolean, unit: String },
    emits: ['update:modelValue'],
    data() { return { typing: false }; },
    computed: { text() { const v = this.modelValue; return v === '' || v == null ? '' : this.typing ? String(v) : Number(v).toLocaleString('en-IN'); } },
    methods: { input(e) { const d = e.target.value.replace(/[^0-9]/g, '').slice(0, 9); e.target.value = d; this.$emit('update:modelValue', d === '' ? '' : Number(d)); } },
    template: `<div class="hexbox money" :class="{bad}"><span aria-hidden="true">₹</span><input :id="id" inputmode="numeric" autocomplete="off" :aria-invalid="bad ? 'true' : null" :value="text" @input="input" @focus="typing = true" @blur="typing = false" /><span v-if="unit" class="unit">{{ unit }}</span></div>`
  };

  /* City: type to search, then pick from the list. The list sits above everything, so the section never cuts it off. */
  PH.CityField = {
    props: { modelValue: String, id: String, bad: Boolean },
    emits: ['update:modelValue'],
    data() { return { q: null, open: false, at: 0 }; },
    computed: {
      hits() {
        const q = trim(this.q).toLowerCase();
        if (!q) return PH.CITIES;
        const starts = PH.CITIES.filter((c) => c[0].toLowerCase().indexOf(q) === 0);
        return starts.concat(PH.CITIES.filter((c) => starts.indexOf(c) < 0 && (c[0] + ' ' + c[1]).toLowerCase().indexOf(q) > -1));
      }
    },
    mounted() { this.follow = () => { if (this.open) this.place(); }; window.addEventListener('scroll', this.follow, true); window.addEventListener('resize', this.follow); },
    beforeUnmount() { window.removeEventListener('scroll', this.follow, true); window.removeEventListener('resize', this.follow); },
    methods: {
      place() {
        const b = this.$refs.box.getBoundingClientRect(), p = this.$refs.pop, h = Math.min(p.scrollHeight + 2, 264);
        const below = b.bottom + 6 + h <= window.innerHeight || b.top < h + 6;
        Object.assign(p.style, { left: b.left + 'px', width: b.width + 'px', top: (below ? b.bottom + 6 : b.top - h - 6) + 'px' });
      },
      show() { if (this.open) return; this.open = true; this.at = Math.max(0, this.hits.findIndex((c) => c[0] === this.modelValue)); this.$refs.pop.showPopover(); this.$nextTick(() => { this.place(); this.keepInView(); }); },
      hide() { if (!this.open) return; this.open = false; this.$refs.pop.hidePopover(); },
      pick(c) { this.$emit('update:modelValue', c[0]); this.q = null; this.hide(); },
      input(e) { this.q = e.target.value; this.at = 0; if (!trim(this.q)) this.$emit('update:modelValue', ''); this.show(); this.$nextTick(this.place); },
      /* Leaving the field keeps an exact match and drops anything else, so the city is always one from the list */
      blur() {
        if (this.q !== null) { const c = PH.CITIES.find((x) => x[0].toLowerCase() === trim(this.q).toLowerCase()); if (c) this.$emit('update:modelValue', c[0]); else if (trim(this.q)) this.$emit('update:modelValue', ''); }
        this.q = null; this.hide();
      },
      keepInView() { const el = this.$refs.pop.children[this.at]; if (el) el.scrollIntoView({ block: 'nearest' }); },
      key(e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (!this.open) { this.show(); return; }
          const n = this.hits.length;
          if (n) { this.at = (this.at + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; this.$nextTick(this.keepInView); }
        } else if (e.key === 'Enter' && this.open) { e.preventDefault(); if (this.hits[this.at]) this.pick(this.hits[this.at]); }
        else if (e.key === 'Escape' && this.open) { e.stopPropagation(); this.q = null; this.hide(); }
      }
    },
    template: `<div class="cbx" ref="box"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z" /><circle cx="12" cy="9.500" r="2.500" /></svg>
<input class="f" :id="id" role="combobox" autocomplete="off" spellcheck="false" placeholder="Search city" aria-autocomplete="list" :aria-expanded="open ? 'true' : 'false'" :aria-controls="id + '-l'" :aria-activedescendant="open && hits.length ? id + '-' + at : null" :class="{bad}" :aria-invalid="bad ? 'true' : null" :value="q === null ? modelValue : q" @input="input" @focus="$event.target.select()" @click="show" @blur="blur" @keydown="key" />
<ul popover="manual" ref="pop" class="cbx-l" role="listbox" :id="id + '-l'" aria-label="Cities"><li v-for="(c, i) in hits" :key="c[0]" role="option" :id="id + '-' + i" :aria-selected="c[0] === modelValue ? 'true' : 'false'" :class="{at: i === at}" @mousedown.prevent="pick(c)" @mousemove="at = i"><b>{{ c[0] }}</b><span>{{ c[1] }}</span></li><li v-if="!hits.length" class="none">No city matches “{{ q }}”</li></ul></div>`
  };

  /* A facility's own GSTIN. The state comes from its city and the PAN from the organisation, so only two characters are left to type. */
  PH.GstinField = {
    props: { id: String, code: String, state: String, pan: String, ent: String, chk: String, badEnt: Boolean, badChk: Boolean },
    emits: ['set'],
    data() { return { msg: '' }; },
    methods: {
      one(k, e) {
        const c = e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(-1);
        e.target.value = c;
        this.msg = '';
        this.$emit('set', { [k]: c });
        if (c && k === 'ent') this.$refs.chk.focus();
      },
      back(e) { if (e.key === 'Backspace' && !e.target.value) { e.preventDefault(); this.$refs.ent.focus(); } },
      paste(e) {
        const hit = ((e.clipboardData || window.clipboardData).getData('text') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').match(/([0-9]{2})([A-Z]{5}[0-9]{4}[A-Z])([1-9A-Z])Z([0-9A-Z])/);
        if (!hit) return;
        e.preventDefault();
        if (this.pan && hit[2] !== this.pan) { this.msg = 'That GSTIN belongs to PAN ' + hit[2] + ', not ' + this.pan + '.'; return; }
        if (this.code && hit[1] !== this.code) { this.msg = 'That GSTIN starts with ' + hit[1] + '. ' + this.state + ' is ' + this.code + '.'; return; }
        this.msg = '';
        this.$emit('set', { ent: hit[3], chk: hit[4] });
        this.$nextTick(() => this.$refs.chk.focus());
      }
    },
    template: `<div><div class="segs gparts" role="group" :aria-labelledby="id + '-l'" @paste="paste">
<div class="pseg gp-2"><div class="f mono gp-fixed" :class="{empty: !code}" :title="code ? code + ' · ' + state : 'From the city'">{{ code || '00' }}</div></div>
<div class="pseg gp-pan"><div class="f mono gp-fixed" :class="{empty: !pan}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px;color:#8C93AE"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>{{ pan || 'PAN' }}</div></div>
<div class="pseg gp-1"><input class="f mono seg-in" ref="ent" :id="id + '-ent'" maxlength="2" autocomplete="off" spellcheck="false" placeholder="1" aria-label="GSTIN entity number" :class="{bad: badEnt}" :aria-invalid="badEnt ? 'true' : null" :value="ent" @input="one('ent', $event)" /></div>
<div class="pseg gp-1"><div class="f mono gp-fixed">Z</div></div>
<div class="pseg gp-1"><input class="f mono seg-in" ref="chk" :id="id + '-chk'" maxlength="2" autocomplete="off" spellcheck="false" placeholder="0" aria-label="GSTIN check character" :class="{bad: badChk}" :aria-invalid="badChk ? 'true' : null" :value="chk" @input="one('chk', $event)" @keydown="back" /></div>
</div>
<div v-if="msg" class="hn amb" :key="msg" data-fx>{{ msg }}</div>
<div v-else-if="badEnt || badChk" class="ferr" data-fx>{{ badEnt && badChk ? 'Enter the entity number and the last character.' : badEnt ? 'Enter the entity number. It’s usually 1.' : 'Enter the last character of the GSTIN.' }}</div></div>`
  };

  /* A line that folds something away. A span, so it still opens when the form around it is read-only. */
  PH.Fold = {
    props: { modelValue: Boolean, label: String, count: [Number, String], id: String },
    emits: ['update:modelValue'],
    template: `<div class="fold"><span role="button" tabindex="0" class="fold-b" :aria-expanded="modelValue ? 'true' : 'false'" :aria-controls="id" @click="$emit('update:modelValue', !modelValue)" @keydown.enter.prevent="$emit('update:modelValue', !modelValue)" @keydown.space.prevent="$emit('update:modelValue', !modelValue)">{{ label }}<span v-if="count" class="fold-n">{{ count }}</span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></span>
<div class="clps" :id="id" :class="{closed: !modelValue}" :inert="modelValue ? null : ''"><div class="clps-in"><div class="fold-in"><slot></slot></div></div></div></div>`
  };

  /* A drawer from the right, like the one for people. The foot slot holds its buttons. */
  PH.SideDrawer = {
    props: { title: String, close: Function, submit: Function },
    mounted() { this.$nextTick(() => { const el = this.$el.querySelector('.pd-b input:not(:disabled),.pd-b button:not(:disabled)') || this.$el.querySelector('.pp-x'); if (el) el.focus({ preventScroll: true }); }); },
    methods: { trap: PH.trapTab },
    template: `<div class="pd-wrap" @keydown.tab="trap">
<div class="pd-scrim" @mousedown="close" @wheel.prevent></div>
<form class="pd" role="dialog" aria-modal="true" aria-labelledby="pd-t" novalidate @submit.prevent="submit">
<div class="pd-h"><h2 id="pd-t">{{ title }}</h2><button type="button" class="pp-x" aria-label="Close" @click="close"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div>
<div class="pd-b"><slot></slot></div>
<div class="pd-foot"><slot name="foot"></slot></div>
</form>
</div>`
  };
})();
