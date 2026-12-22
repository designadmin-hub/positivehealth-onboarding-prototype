/* Step 6, Final review: everything from the first five steps, the approval, and creating the provider. */
(function () {
  const PARTS = ['organisation', 'facilities', 'modules', 'plan', 'kyc'];
  const REVIEWERS = PH.LEADS.slice(2);
  const ICON = {
    organisation: '<path d="M4 21V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v15M3 21h18M8.5 8.500h2M13.500 8.500h2M8.500 12.500h2M13.500 12.500h2M10 21v-4h4v4"/>',
    facilities: '<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    modules: '<rect x="4" y="4" width="7" height="7" rx="1.800"/><rect x="13" y="4" width="7" height="7" rx="1.800"/><rect x="4" y="13" width="7" height="7" rx="1.800"/><rect x="13" y="13" width="7" height="7" rx="1.800"/>',
    plan: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3 10h18M7 15h4"/>',
    kyc: '<path d="M7 3h7l5 5v13H5V5a2 2 0 0 1 2-2zM14 3v5h5M9 14.500l2.200 2.200L15.500 12"/>',
    workspace: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.200 3 3.200 15 0 18M12 3c-3.200 3-3.200 15 0 18"/>'
  };

  const SCENARIOS = [
    { id: 'progress', label: 'Steps still to finish' },
    { id: 'ready', label: 'Ready to submit' },
    { id: 'sent', label: 'Waiting for the reviewer' },
    { id: 'reviewer', label: 'What the reviewer sees' },
    { id: 'changes', label: 'Changes requested' },
    { id: 'approved', label: 'Approved' },
    { id: 'created', label: 'Provider created' }
  ];

  /* ---------- Where the approval is ----------
     rv: draft → sent → approved → created, or sent → changes → sent again.
     The five steps are locked from the moment it is sent, unless it comes back. */
  const isOpen = (st) => (st.rv === 'draft' || st.rv === 'changes') && st.as === 'lead';
  PH.reviewOpen = isOpen;
  const lock = (on) => {
    const kept = PH.store.org.kept;
    PARTS.forEach((id) => { const k = kept[id]; if (!k) return; k.state.ro = on; if (on) k.scenario = 'readonly'; else if (k.scenario === 'readonly') k.scenario = 'complete'; });
  };
  const allDone = () => PARTS.every((id) => PH.stepView(id).done);
  const scenarioOf = (st) => (st.rv === 'draft' ? (allDone() ? 'ready' : 'progress') : st.rv === 'sent' ? (st.as === 'rev' ? 'reviewer' : 'sent') : st.rv);
  /* The controls and the link always name the state on screen */
  PH.syncReview = () => {
    const O = PH.store.org;
    if (O.step !== 'review') return;
    const s = scenarioOf(O.state);
    if (O.scenario !== s) { O.scenario = s; PH.setUrlScenario(s); }
  };
  /* Reopening a step that was sent takes the whole submission back */
  PH.pullBackReview = () => {
    const r = PH.reviewState();
    if (!r || (r.rv !== 'sent' && r.rv !== 'approved')) return;
    Object.assign(r, { rv: 'draft', on: '', okOn: '', as: 'lead', reminded: false });
    lock(false);
  };
  /* A step scenario picked by name starts afresh, so an approval that no longer fits goes */
  PH.dropReview = () => {
    const O = PH.store.org, r = O.kept.review;
    if (!r) return;
    if (!isOpen(Object.assign({}, r.state, { as: 'lead' }))) lock(false);
    delete O.kept.review;
  };

  const weekend = (s) => [0, 6].indexOf(new Date(s + 'T00:00:00').getDay()) > -1;
  const workdays = (s, n) => { while (n > 0) { s = PH.addDays(s, 1); if (!weekend(s)) n--; } return s; };
  /* A review takes up to three working days */
  const dueFrom = (on) => workdays(on, 3);
  /* The contract start only counts once the plan is finished */
  const dateError = (st, planned) => {
    const start = planned ? PH.planState().start : '', due = dueFrom(st.on || PH.TODAY);
    if (!st.golive) return 'Pick the go-live date.';
    if (start && st.golive < start) return 'The contract starts on ' + PH.fmtDay(start) + '. Pick that day or later.';
    if (st.golive <= due) return 'The review can take until ' + PH.fmtDate(due) + '. Pick a later date.';
    return '';
  };

  const preset = function (name, p, keep) {
    const O = PH.store.org, closed = /^(sent|reviewer|approved|created)$/.test(name);
    if (!keep) PARTS.forEach((id) => { delete O.kept[id]; });
    const fill = (id, s) => { O.kept[id] = { scenario: s, state: PH.stepOf(id).preset(s, p), savedAt: O.savedAt }; };
    /* Steps nobody opened yet are read as they would open */
    PARTS.forEach((id) => { if (!O.kept[id]) fill(id, closed || name === 'changes' ? 'readonly' : name === 'progress' ? PH.stepOf(id).def(p) : 'complete'); });
    if (name === 'progress' && !keep && allDone()) { fill('facilities', 'progress'); fill('kyc', 'progress'); }
    /* Opened from the stepper: show what the steps really hold */
    if (keep && !allDone()) name = 'progress'; else if (keep && name === 'progress') name = 'ready';
    O.scenario = name;
    lock(/^(sent|reviewer|approved|created)$/.test(name));

    const s = PH.stepBase({
      rv: name === 'progress' || name === 'ready' ? 'draft' : name === 'reviewer' ? 'sent' : name, as: name === 'reviewer' ? 'rev' : 'lead',
      golive: p.golive || '2027-01-14', rev: REVIEWERS[0], note: '', on: '', backOn: '', okOn: '', madeOn: '', asks: [], reminded: false, sending: false, need: false
    });
    if (s.rv !== 'draft') Object.assign(s, { on: '2026-11-30', note: 'Please review by Thursday.' });
    if (name === 'approved' || name === 'created') s.okOn = '2026-12-01';
    if (name === 'created') s.madeOn = PH.TODAY;
    if (name !== 'progress' && dateError(s, true)) { const from = [PH.planState().start, PH.addDays(dueFrom(s.on || PH.TODAY), 1)].sort()[1]; s.golive = weekend(from) ? workdays(from, 1) : from; }
    if (name === 'changes') {
      const names = PH.facilityNames();
      Object.assign(s, { backOn: '2026-12-01', asks: [
        { id: 'facilities', t: 'Is the registration number for ' + names[names.length - 1] + ' still current?', ok: false },
        { id: 'plan', t: 'Service starts after the first payment, but go-live is earlier. Please set it to start on go-live.', ok: false }
      ] });
    }
    return s;
  };

  /* ---------- Values for the page ---------- */
  function vals(me) {
    const st = me.state, org = PH.store.org, f = PH.facts(), DAY = PH.TODAY, d = PH.fmtDate;
    const views = PARTS.map(PH.stepView), O = views[0], undone = views.filter((v) => !v.done);
    const rev = st.as === 'rev', open = isOpen(st), dErr = dateError(st, views[3].done), host = O.host;
    const many = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'), nameOf = (id) => PH.stepOf(id).name;
    const sync = () => { if (org.state === st) PH.syncReview(); };
    const top = () => window.scrollTo({ top: 0, behavior: PH.store.proto.reduce ? 'auto' : 'smooth' });
    const move = (o, on) => { lock(on); me.put(Object.assign({ need: false, sending: false }, o)); sync(); top(); };
    const focusOn = (sel) => Vue.nextTick(() => { const el = document.querySelector(sel); if (el) el.focus(); });
    const openStep = (id) => PH.go(PH.stepHash(me.rid, id));

    /* ---------- Details: a card for each step, and one for what gets set up ---------- */
    const all = views.concat([{
      id: 'workspace', name: 'Workspace', done: true, from: 'organisation',
      rows: [['Sign-in page', host], ['Administrators', O.admins ? O.admins + (st.rv === 'created' ? ' invited' : ' to invite') : ''], ['Brand colour', O.brand]],
      groups: [['Set up when the provider is created', O.region], ['Switched on', [['Modules', views[2].names.join('\n')]]], ['Invited by email', O.people.length ? O.people : [['Administrators', '']]]]
    }]);
    const row = (r) => ({ l: r[0], v: r[1] || 'Not added yet', none: !r[1], mono: !!r[2] && !!r[1] });
    const asked = (id) => st.rv === 'changes' && st.asks.find((a) => a.id === id && !a.ok);
    const show = (id) => () => me.set({ drawer: { kind: 'detail', id } });
    const cards = all.map((v) => ({
      id: v.id, name: v.name, icon: ICON[v.id], ok: v.done && !asked(v.id),
      sub: v.from ? (st.rv === 'created' ? 'Set up' : 'Set up when created') : asked(v.id) ? 'Change requested' : v.done ? 'Complete' : 'In progress',
      plain: !!v.from, rows: v.rows.map(row), line: v.done ? '' : v.left, bad: !v.done && st.need, view: show(v.id), edit: open ? () => openStep(v.from || v.id) : null
    }));

    /* ---------- The approval ---------- */
    const left = st.asks.filter((a) => !a.ok).length, ready = !undone.length && !dErr && !(st.rv === 'changes' && left);
    const STATUS = {
      draft: ['Not submitted', 'pl-grey'], sent: rev ? ['Waiting for you', 'pl-ind'] : ['In review', 'pl-pend'], changes: ['Changes requested', 'pl-bad'],
      approved: ['Approved', 'pl-ok'], created: ['Created', 'pl-ok']
    }[st.rv];
    const reach = { draft: 0, sent: 1, changes: 1, approved: 2, created: 3 }[st.rv];
    const track = [
      { l: st.on ? 'Submitted' : 'Submit for review', t: st.on ? PH.ME + ' · ' + d(st.on) : undone.length ? 'After every step is finished' : 'Ready to submit' },
      { l: st.okOn ? 'Approved' : 'Approval', t: st.rv === 'sent' ? st.rev + ' · by ' + d(dueFrom(st.on)) : st.rv === 'changes' ? st.rev + ' asked for ' + many(st.asks.length, 'change') : st.okOn ? st.rev + ' · ' + d(st.okOn) : st.rev },
      { l: st.madeOn ? 'Provider created' : 'Create provider', t: st.madeOn ? PH.ME + ' · ' + d(st.madeOn) : st.rv === 'approved' ? 'Ready to create' : 'After approval' }
    ].map((x, i) => Object.assign(x, { n: i + 1, done: i < reach, now: i === reach, bad: i === 1 && st.rv === 'changes' }));
    const TIP = {
      draft: 'The reviewer checks everything below. The steps are locked while they do.', changes: 'Fix what was asked, tick each one, then submit again.',
      sent: rev ? 'Check everything below. Approve it, or ask for changes.' : 'Every step is locked until the review is done. Withdraw it to make changes.',
      approved: 'Creating the provider sets up the sign-in page and invites the administrators.', created: 'The administrators sign in from the email they were sent.'
    }[st.rv];
    const box = (l, v, o) => Object.assign({ l, v, none: !v }, o);
    const go = box('Go-live date', PH.fmtDay(st.golive), { tip: 'The day staff can start working.' }), note = box(rev ? 'Note from ' + PH.ME : 'Note for the reviewer', st.note || '', { empty: 'No note' });
    const boxes = open ? null : st.rv === 'created' ? [box('Sign-in page', host, { copy: 'sign-in page' }), go, box('Invited', O.people.map((x) => x[1].split('\n')[0].replace(' (primary)', '')).join(', '))]
      : [go, rev ? box('Submitted by', PH.ME) : box('Reviewer', st.rev), note];

    /* ---------- What can be done ---------- */
    const submit = () => {
      if (st.sending) return;
      me.set({ sending: true });
      setTimeout(() => {
        if (!st.sending) return;
        move({ rv: 'sent', on: DAY, backOn: '', okOn: '', asks: [], reminded: false }, true);
        PH.toast('Submitted. ' + st.rev + ' has been told.', 'success');
      }, PH.delay(1000));
    };
    const check = () => {
      if (ready) return true;
      me.set({ need: true });
      if (undone.length) { PH.toast('Finish ' + undone[0].name + ' to submit.', 'warn'); focusOn('#rv-' + undone[0].id + ' [data-err]'); }
      else if (left) { PH.toast(many(left, 'change') + ' still to fix.', 'warn'); focusOn('.asks li:not(.ok) input'); }
      else { PH.toast('Pick another go-live date to submit.', 'warn'); focusOn('#approval .ferr'); PH.showFirstError('approval'); }
      return false;
    };
    const withdraw = () => PH.confirm({
      title: 'Withdraw this review?', body: ['The steps open again so you can make changes. ' + st.rev + ' is told, and you can submit again when you’re ready.'], confirm: 'Withdraw', busyLabel: 'Withdrawing…', ms: 500,
      done: () => { move({ rv: 'draft', on: '' }, false); PH.toast('Review withdrawn.', 'info'); }
    });
    const approve = () => PH.confirm({
      title: 'Approve ' + f.name + '?', body: [PH.ME + ' can then create the provider, which goes live on ' + d(st.golive) + '.'], confirm: 'Approve', busyLabel: 'Approving…',
      done: () => { move({ rv: 'approved', okOn: DAY }, true); PH.toast('Approved. ' + PH.ME + ' has been told.', 'success'); }
    });
    const create = () => PH.askCreate({
      name: f.name, host, admins: O.admins, passed: d(st.okOn),
      done: () => {
        const L = PH.store.list;
        move({ rv: 'created', madeOn: DAY }, true);
        L.gone.push(me.provider.id);
        L.providers = L.providers.filter((x) => x.id !== me.provider.id);
      }
    });
    const home = { l: 'Back to provider list', go: () => PH.go('#/onboarding'), soft: rev };
    const acts = open ? null : rev ? (st.rv === 'sent' ? [{ l: 'Ask for changes', soft: true, go: () => me.set({ drawer: { kind: 'ask', on: [], text: {}, tried: false } }) }, { l: 'Approve', go: approve }] : [home])
      : st.rv === 'sent' ? [{ l: 'Withdraw', soft: true, go: withdraw }, { l: st.reminded ? 'Reminder sent' : 'Send a reminder', off: st.reminded, go: () => { me.put({ reminded: true }); PH.toast('Reminder sent to ' + st.rev + '.', 'success'); } }]
        : st.rv === 'approved' ? [{ l: 'Create provider', go: create }] : [home];

    /* ---------- Drawers: everything in one step, or the reviewer's list of changes ---------- */
    const dw = st.drawer;
    let detail = null, ask = null;
    if (dw && dw.kind === 'detail') {
      const i = all.findIndex((v) => v.id === dw.id), v = all[i], next = all[i + 1], prev = all[i - 1];
      const close = () => { const id = st.drawer.id; me.set({ drawer: null }); focusOn('#rv-' + id + ' [data-view]'); };
      const turn = (x) => () => { show(x.id)(); Vue.nextTick(() => { const el = document.querySelector('.pd-b'); if (el) el.scrollTop = 0; }); };
      detail = {
        id: v.id, title: v.name, groups: v.groups.map((g) => ({ h: g[0], rows: g[1].map(row) })), close, edit: open ? () => openStep(v.from || v.id) : null, editText: 'Edit ' + (v.from ? nameOf(v.from) : v.name),
        prev: prev && turn(prev), prevName: prev && prev.name, next: next ? turn(next) : close, nextName: next && next.name
      };
    }
    if (dw && dw.kind === 'ask') {
      const set = (o) => me.set({ drawer: Object.assign({}, st.drawer, o) }), close = () => { me.set({ drawer: null }); focusOn('.sbar .b2:not(.sbar-b)'); };
      const text = (id) => String(dw.text[id] || '').trim();
      ask = {
        close, none: dw.tried && !dw.on.length,
        items: PARTS.map((id) => ({
          id, name: nameOf(id), on: dw.on.indexOf(id) > -1, text: dw.text[id] || '', bad: dw.tried && dw.on.indexOf(id) > -1 && !text(id),
          flip: (ev) => { const on = ev.target.checked; set({ on: PARTS.filter((x) => (x === id ? on : dw.on.indexOf(x) > -1)) }); if (on) focusOn('#ask-' + id); },
          type: (ev) => set({ text: Object.assign({}, st.drawer.text, { [id]: ev.target.value }) })
        })),
        send: () => {
          if (!dw.on.length || dw.on.some((id) => !text(id))) { set({ tried: true }); focusOn(dw.on.length ? '.pd [aria-invalid="true"]' : '.pd .ck input'); return; }
          const asks = dw.on.map((id) => ({ id, t: text(id), ok: false }));
          me.set({ drawer: null });
          move({ rv: 'changes', backOn: DAY, asks }, false);
          PH.toast('Sent back to ' + PH.ME + ' with ' + many(asks.length, 'change') + '.', 'success');
        }
      };
    }

    const leftText = {
      draft: undone.length ? many(undone.length, 'step') + ' left to finish' : dErr ? 'Go-live date to fix' : 'Everything is complete',
      sent: rev ? 'Waiting for your review' : 'Waiting for ' + st.rev, changes: rev ? 'Waiting for ' + PH.ME : left ? many(left, 'change') + ' left to fix' : undone.length ? many(undone.length, 'step') + ' left to finish' : 'All changes fixed',
      approved: rev ? 'Waiting for ' + PH.ME : 'Ready to create', created: 'Goes live on ' + d(st.golive)
    }[st.rv];
    const page = PH.shell(me, {
      step: 'review', title: f.name, left: leftText, can: ready, check, cont: st.rv === 'changes' ? 'Submit again' : 'Submit for review', go: submit, busy: st.sending ? 'Submitting…' : '', acts,
      saved: open ? '' : st.madeOn ? 'Created ' + d(st.madeOn) : st.okOn ? 'Approved ' + d(st.okOn) : st.rv === 'changes' ? 'Sent back ' + d(st.backOn) : st.on ? 'Submitted ' + d(st.on) : 'Not submitted yet'
    });
    return Object.assign(page, {
      st, cards, track, tip: TIP, status: { t: STATUS[0], cls: STATUS[1] }, open, boxes, reviewers: REVIEWERS, dErr, dBad: !!dErr && st.need,
      sum: undone.length ? (st.need ? { t: 'Needs fixing', cls: 'pl-bad' } : { t: undone.length + ' to finish', cls: 'pl-fill' }) : st.rv === 'changes' && left ? { t: left + ' to fix', cls: 'pl-fill' } : { t: 'Complete', cls: 'pl-ok' },
      put: (k) => (v) => me.put({ [k]: v }), typed: (k) => (ev) => me.put({ [k]: ev.target.value }),
      asks: st.rv !== 'changes' ? null : st.asks.map((a) => ({
        id: a.id, name: nameOf(a.id), icon: ICON[a.id], t: a.t, ok: a.ok, open: open ? () => openStep(a.id) : null,
        flip: (ev) => me.put({ asks: st.asks.map((x) => (x.id === a.id ? Object.assign({}, x, { ok: ev.target.checked }) : x)) })
      })),
      detail, ask
    });
  }

  PH.ReviewScreen = {
    name: 'ReviewScreen',
    components: { StepShell: PH.StepShell, InfoTip: PH.InfoTip, DateField: PH.DateField, SideDrawer: PH.SideDrawer, CopyBtn: PH.CopyBtn },
    template: `<step-shell :v="V" about="Check everything, then send it for approval. The provider is created after that.">
<section class="card sec" id="approval" aria-labelledby="ap-h">
<div class="fac-h"><h2 id="ap-h" class="sec-t">Approval</h2><info-tip about="the approval" :text="V.tip"></info-tip><span class="pl" :class="V.status.cls" :key="V.status.t" data-fx>{{ V.status.t }}</span></div>
<div class="sb">
<ol class="gr track"><li v-for="t in V.track" :key="t.n" :class="{done: t.done, now: t.now, bad: t.bad}" :aria-current="t.now ? 'step' : null"><span class="tr-n"><svg v-if="t.done" class="ic draw" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg><template v-else>{{ t.n }}</template></span><span class="tr-t"><b>{{ t.l }}</b><span :key="t.t" data-fx>{{ t.t }}</span></span></li></ol>
<ul v-if="V.asks" class="asks" aria-label="Changes the reviewer asked for"><li v-for="a in V.asks" :key="a.id" :class="{ok: a.ok}"><span class="av sq" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24" v-html="a.icon"></svg></span><div class="ic-id"><b>{{ a.name }}</b><span>{{ a.t }}</span></div>
<div v-if="a.open" class="ak-a"><button type="button" class="lnk" :aria-label="'Open ' + a.name" @click="a.open">Open step</button><label class="ck"><input type="checkbox" :aria-label="a.name + ': fixed'" :checked="a.ok" @change="a.flip" />Fixed</label></div></li></ul>
<div v-if="V.open" class="gr">
<div>
<div class="lb-r"><label class="lb" for="f-golive">Go-live date</label><info-tip about="the go-live date" text="The day staff can start working. You can still change it after the provider is created."></info-tip></div>
<date-field id="f-golive" label="Go-live date" placeholder="Pick a date" :bad="V.dBad" :model-value="V.st.golive" @update:model-value="V.put('golive')($event)"></date-field>
<div v-if="V.dErr" :class="V.dBad ? 'ferr' : 'hn amb'" :key="V.dErr" data-fx>{{ V.dErr }}</div>
</div>
<div>
<div class="lb-r"><label class="lb" for="f-rev">Reviewer</label></div>
<select class="f" id="f-rev" :value="V.st.rev" @change="V.typed('rev')($event)"><option v-for="r in V.reviewers" :key="r" :value="r">{{ r }}</option></select>
</div>
<div>
<div class="lb-r"><label class="lb" for="f-note">Note for the reviewer <small>(optional)</small></label></div>
<input class="f" id="f-note" autocomplete="off" maxlength="140" placeholder="Anything they should know" :value="V.st.note" @input="V.typed('note')($event)" />
</div>
</div>
<div v-else class="gr">
<div v-for="b in V.boxes" :key="b.l"><div class="lb-r"><span class="lb">{{ b.l }}</span><info-tip v-if="b.tip" :about="b.l" :text="b.tip"></info-tip><copy-btn v-if="b.copy && b.v" :text="b.v" :what="b.copy"></copy-btn></div>
<div class="calc" :class="{none: b.none}"><span>{{ b.v || b.empty || 'Not added yet' }}</span></div></div>
</div>
</div>
</section>

<section class="card sec" aria-labelledby="dt-h">
<div class="fac-h"><h2 id="dt-h" class="sec-t">Details</h2><span class="pl" :class="V.sum.cls" :key="V.sum.t" data-fx>{{ V.sum.t }}</span></div>
<div class="sb">
<div class="plist">
<div v-for="c in V.cards" :key="c.id" class="icard" :id="'rv-' + c.id" role="group" :aria-label="c.name" :class="{bad: c.bad}">
<div class="ic-top"><span class="av sq" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24" v-html="c.icon"></svg></span>
<div class="ic-id"><b>{{ c.name }}</b><span class="c-st"><svg v-if="c.ok && !c.plain" class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>{{ c.sub }}</span></div>
<div class="ic-act">
<button type="button" class="pib" data-view :aria-label="'View ' + c.name + ' details'" title="View details" @click="c.view"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg></button>
<button v-if="c.edit" type="button" class="pib" :aria-label="'Edit ' + c.name" title="Edit" @click="c.edit"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4" /></svg></button>
</div></div>
<dl class="fc-dl"><div v-for="r in c.rows" :key="r.l"><dt>{{ r.l }}</dt><dd :class="{mono: r.mono, none: r.none}">{{ r.v }}</dd></div></dl>
<div v-if="c.line" class="ic-err" :class="{calm: !c.bad}"><span><span class="ferr">{{ c.line }}</span></span><button v-if="c.edit" type="button" class="lnk" data-err :aria-label="'Finish ' + c.name" @click="c.edit">Finish</button></div>
</div>
</div>
</div>
</section>

<template #over><transition name="pd"><side-drawer v-if="V.detail" :title="V.detail.title" :close="V.detail.close" :submit="V.detail.next">
<div class="rd" :key="V.detail.id" data-fx><section v-for="g in V.detail.groups" :key="g.h"><h3>{{ g.h }}</h3><dl class="kv"><div v-for="(r, i) in g.rows" :key="i"><dt>{{ r.l }}</dt><dd :class="{mono: r.mono, none: r.none}">{{ r.v }}</dd></div></dl></section></div>
<template #foot><button v-if="V.detail.edit" type="button" class="lnk" @click="V.detail.edit">{{ V.detail.editText }}</button>
<span class="pd-acts"><button v-if="V.detail.prev" type="button" class="b2" :aria-label="'Back to ' + V.detail.prevName" @click="V.detail.prev">Back</button><button type="button" class="b1" :aria-label="V.detail.nextName ? 'Next: ' + V.detail.nextName : 'Done'" @click="V.detail.next">{{ V.detail.nextName ? 'Next' : 'Done' }}</button></span></template>
</side-drawer>
<side-drawer v-else-if="V.ask" title="Ask for changes" :close="V.ask.close" :submit="V.ask.send">
<div role="group" aria-labelledby="ask-l"><div class="lb-r"><span class="lb" id="ask-l">Which steps need changes?</span></div>
<div class="rbox aq"><div v-for="x in V.ask.items" :key="x.id"><label class="ck"><input type="checkbox" :checked="x.on" @change="x.flip" />{{ x.name }}</label>
<div v-if="x.on" data-fx><textarea class="f" :id="'ask-' + x.id" rows="2" maxlength="240" placeholder="What needs to change?" :aria-label="'What needs to change in ' + x.name" :class="{bad: x.bad}" :aria-invalid="x.bad ? 'true' : null" :value="x.text" @input="x.type"></textarea><div v-if="x.bad" class="ferr" data-fx>Say what needs to change.</div></div></div></div>
<div v-if="V.ask.none" class="ferr" data-fx>Tick at least one step.</div></div>
<template #foot><button type="button" class="lnk" @click="V.ask.close">Cancel</button><span class="pd-acts"><button type="submit" class="b1">Send back</button></span></template>
</side-drawer></transition></template>
</step-shell>`,
    setup() { const me = PH.stepSelf(); return { V: Vue.computed(() => vals(me)) }; }
  };

  PH.defineStep('review', {
    screen: 'ReviewScreen', scenarios: SCENARIOS, preset, now: scenarioOf,
    def: (p) => { const k = PH.stageOf(p, 'review'); return p.isNew ? 'progress' : k === 'done' ? 'approved' : k === 'progress' ? 'sent' : 'progress'; }
  });
})();
