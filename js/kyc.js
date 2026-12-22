/* Step 5, KYC: the documents, then the agreement and its e-signatures. */
(function () {
  const US = 'PositiveHealth Technologies Private Limited';
  const DAY = PH.fmtDate(PH.TODAY), UNTIL = PH.addDays(PH.TODAY, 14);
  const MAX_MB = 5;
  const ENTITY_DOC = {
    pvt: ['Certificate of incorporation', 'From the Registrar of Companies.'], pub: ['Certificate of incorporation', 'From the Registrar of Companies.'], llp: ['LLP incorporation certificate', 'From the Registrar of Companies.'],
    trust: ['Trust or society registration', 'The certificate from the state registrar.'], firm: ['Partnership deed', 'Signed by every partner.'], sole: ['Proof of ownership', 'A shop licence, or the GST or Udyam certificate, in the owner’s name.']
  };
  const METHODS = [{ v: 'aadhaar', l: 'Aadhaar e-sign' }, { v: 'dsc', l: 'DSC token' }, { v: 'esign', l: 'Electronic' }];
  const METHOD_NAME = { aadhaar: 'Aadhaar e-sign', dsc: 'DSC token', esign: 'Electronic signature' };

  /* The list follows the Organisation step: what kind of company it is, and whether it has GST */
  function docList(f) {
    const inc = ENTITY_DOC[f.entity] || ENTITY_DOC.pvt, noId = f.entity === 'firm' || f.entity === 'sole';
    const gst = { reg: ['GST registration certificate', 'Form GST REG-06, first page.'], none: ['Declaration of non-registration', 'On the provider’s letterhead, signed.'], pending: ['GST application receipt', 'The receipt with the ARN.'] }[f.gst];
    const held = f.acc.filter((k) => f.certs[k] && f.certs[k].no);
    return [
      { id: 'pan', name: 'PAN card', tip: 'The company’s card, not a director’s.', no: f.pan, what: 'PAN' },
      { id: 'gst', name: gst[0], tip: gst[1], no: f.gst === 'reg' ? f.gstin : null, what: 'GSTIN' },
      { id: 'inc', name: inc[0], tip: inc[1], no: noId ? null : f.idno, what: 'registration number' },
      { id: 'ce', name: 'Hospital licence', tip: 'The Clinical Establishments Act certificate.', no: f.ce, what: 'registration number' },
      { id: 'acc', name: 'Accreditation', tip: 'NABH or JCI. Skip it if the provider holds neither.', no: held.length ? f.certs[held[0]].no : null, what: 'certificate number', optional: true },
      { id: 'sign', name: 'Authorised signatory', tip: 'Photo ID, and the letter that lets them sign for the provider, in one file.', no: null },
      { id: 'bank', name: 'Cancelled cheque', tip: 'Or a bank letter with the account name and IFSC.', no: null }
    ];
  }
  const FILE = { pan: 'pan-card.pdf', gst: 'gst-certificate.pdf', inc: 'incorporation.pdf', ce: 'hospital-licence.pdf', acc: 'accreditation.pdf', sign: 'signatory-id-and-letter.pdf', bank: 'cancelled-cheque.jpg' };

  const SCENARIOS = [
    { id: 'progress', label: 'In progress' },
    { id: 'fresh', label: 'Just started' },
    { id: 'rejected', label: 'Document sent back' },
    { id: 'verified', label: 'Documents verified' },
    { id: 'sent', label: 'Waiting for signature' },
    { id: 'signed', label: 'Ready to countersign' },
    { id: 'declined', label: 'Signing declined' },
    { id: 'expired', label: 'Signing link expired' },
    { id: 'noplan', label: 'Plan not finished' },
    { id: 'complete', label: 'All complete' },
    { id: 'readonly', label: 'Submitted (read-only)' }
  ];
  /* Every place the agreement can be. The prototype controls list these. */
  PH.AG_STATES = [{ id: 'none', label: 'Not sent' }, { id: 'sent', label: 'Waiting for signature' }, { id: 'signed', label: 'Signed by the provider' }, { id: 'complete', label: 'Countersigned' }, { id: 'declined', label: 'Declined' }, { id: 'expired', label: 'Link expired' }];
  PH.setAgreement = (st, s) => { st.ag = Object.assign({}, st.ag, { s }); };

  const preset = function (name) {
    const doc = (s, k, o) => Object.assign({ s, file: s === 'missing' || s === 'asked' ? '' : FILE[k], on: s === 'missing' ? '' : 'Mon 30 Nov' }, o);
    const good = (ks) => ks.reduce((a, k) => Object.assign(a, { [k]: doc('ok', k) }), {});
    const s = PH.stepBase({ docs: {}, ag: { s: 'none', method: 'aadhaar', on: 'Mon 30 Nov', until: '2026-12-14', signedOn: 'Tue 1 Dec', doneOn: DAY, reminded: false }, noplan: name === 'noplan', view: null, open: 'docs' });
    const every = ['pan', 'gst', 'inc', 'ce', 'acc', 'sign', 'bank'];
    if (name === 'fresh') return s;
    if (name === 'progress') { s.docs = Object.assign(good(['pan', 'gst']), { inc: doc('asked', 'inc'), ce: doc('asked', 'ce') }); return s; }
    if (name === 'rejected') { s.docs = Object.assign(good(['pan', 'gst', 'inc', 'ce', 'sign']), { bank: doc('bad', 'bank', { why: 'The account name on this cheque doesn’t match the legal name. Upload one that does, or a bank letter.' }) }); return s; }
    s.docs = good(every);
    s.open = 'agreement';
    if (name === 'sent' || name === 'signed' || name === 'declined' || name === 'expired') s.ag.s = name;
    if (name === 'expired') Object.assign(s.ag, { on: 'Mon 16 Nov', until: '2026-11-30' });
    if (name === 'complete' || name === 'readonly') { s.ag.s = 'complete'; s.open = null; }
    /* Everything was signed before the provider went to final review on Mon 30 Nov */
    if (name === 'readonly') { Object.assign(s.ag, { on: 'Thu 26 Nov', signedOn: 'Fri 27 Nov', doneOn: 'Mon 30 Nov' }); every.forEach((k) => { s.docs[k].on = 'Wed 25 Nov'; }); s.ro = true; }
    return s;
  };

  /* ---------- Values for the page ---------- */
  function vals(me) {
    const st = me.state, org = PH.store.org, f = PH.facts(), ag = st.ag;
    const plan = PH.planState(), planErr = PH.planErrors(plan), planOk = !st.noplan && !Object.keys(planErr).some((k) => Object.keys(planErr[k]).length);
    const C = PH.planCalc(plan, f, PH.facilityNames().length), who = f.contact ? f.contact.name : '';
    const to = who || 'the primary contact';

    /* ---------- Documents ---------- */
    const list = docList(f), got = (k) => st.docs[k] || { s: 'missing' };
    const setDoc = (k, o) => me.put({ docs: Object.assign({}, st.docs, { [k]: o }) });
    const PILL = { missing: ['Missing', 'pl-grey'], asked: ['Requested', 'pl-pend'], busy: ['Checking…', 'pl-ind'], ok: ['Verified', 'pl-ok'], bad: ['Sent back', 'pl-bad'], fail: ['Not uploaded', 'pl-bad'] };
    const upload = (d) => (ev) => {
      const file = ev.target.files && ev.target.files[0];
      ev.target.value = '';
      if (!file) return;
      const was = got(d.id);
      if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) { setDoc(d.id, { s: 'fail', file: file.name, why: 'Use a PDF, JPG or PNG file.' }); return; }
      if (file.size > MAX_MB * 1024 * 1024) { setDoc(d.id, { s: 'fail', file: file.name, why: 'That file is over ' + MAX_MB + ' MB. Upload a smaller one.' }); return; }
      const src = /\.(jpe?g|png)$/i.test(file.name) ? URL.createObjectURL(file) : '';
      setDoc(d.id, { s: 'busy', file: file.name, on: DAY, src });
      /* Not tied to the scenario's timers, so a check still finishes if you move to another step meanwhile */
      setTimeout(() => {
        if ((st.docs[d.id] || {}).s !== 'busy') return;
        if (org.docCheck === 'fail') { setDoc(d.id, Object.assign({}, was, { s: 'fail', file: file.name, why: 'The upload didn’t finish. Check the connection and try again.' })); return; }
        if (org.docCheck === 'mismatch') { setDoc(d.id, { s: 'bad', file: file.name, on: DAY, src, why: d.no ? 'The ' + d.what + ' on this file doesn’t match ' + d.no + '. Upload the right file, or correct it in the Organisation step.' : 'The name on this file doesn’t match ' + (f.legal || f.name) + '. Upload the right file.' }); return; }
        setDoc(d.id, { s: 'ok', file: file.name, on: DAY, src });
        PH.toast(d.name + ' verified.', 'success');
      }, PH.delay(1500));
    };
    const ask = (ids) => {
      const before = st.docs, next = Object.assign({}, st.docs);
      ids.forEach((k) => { next[k] = { s: 'asked', file: '', on: DAY }; });
      me.put({ docs: next });
      PH.toast((ids.length === 1 ? list.find((d) => d.id === ids[0]).name : ids.length + ' documents') + ' requested from ' + to + '.', 'success', { label: 'Undo', run: () => me.put({ docs: before }) });
    };
    const rows = list.map((d) => {
      const x = got(d.id), open = x.s === 'missing' || x.s === 'asked' || x.s === 'fail' || x.s === 'bad', p = d.optional && x.s === 'missing' ? ['Optional', 'pl-grey'] : PILL[x.s];
      return {
        id: d.id, name: d.name, tip: d.tip, optional: d.optional, no: d.no, hasNo: d.no !== null, what: d.what, st: x.s, pill: p[0], cls: p[1], why: x.why,
        sub: x.s === 'asked' ? 'Asked ' + to + ' on ' + x.on : x.file || '',
        upload: upload(d), upText: x.s === 'missing' || x.s === 'asked' ? 'Upload' : 'Replace', canUp: open, ok: x.s === 'ok',
        ask: x.s === 'missing' || x.s === 'asked' || x.s === 'bad' ? () => ask([d.id]) : null, askText: x.s === 'missing' ? 'Request' : 'Ask again',
        view: x.file && x.s !== 'busy' && x.s !== 'fail' ? () => me.set({ view: { title: d.name, file: x.file, src: x.src || '', rows: [['Name', f.legal || f.name]].concat(d.no ? [[d.what.charAt(0).toUpperCase() + d.what.slice(1), d.no]] : []) } }) : null,
        remove: x.s === 'ok' || x.s === 'bad' ? () => { const before = st.docs; setDoc(d.id, { s: 'missing' }); PH.toast(d.name + ' removed.', 'info', { label: 'Undo', run: () => me.put({ docs: before }) }); } : null
      };
    });
    const need = list.filter((d) => !d.optional), okN = need.filter((d) => got(d.id).s === 'ok').length, back = need.filter((d) => /bad|fail/.test(got(d.id).s)).length;
    const missing = need.filter((d) => got(d.id).s === 'missing').map((d) => d.id), docsDone = okN === need.length;

    /* ---------- Agreement ---------- */
    const setAg = (o) => me.put({ ag: Object.assign({}, st.ag, o) });
    const AG = {
      none: planOk ? ['Not sent', 'pl-grey'] : ['After plan', 'pl-grey'], sent: ['Waiting for signature', 'pl-pend'], signed: ['Ready to countersign', 'pl-ind'],
      complete: ['Complete', 'pl-ok'], declined: ['Declined', 'pl-bad'], expired: ['Link expired', 'pl-bad']
    }[ag.s];
    const agDone = ag.s === 'complete', reach = { none: 0, sent: 1, expired: 1, declined: 1, signed: 2, complete: 3 }[ag.s];
    const track = [
      { l: 'Sent for e-sign', t: reach ? ag.on + ' · ' + METHOD_NAME[ag.method] : 'Not sent yet' },
      { l: 'Signed by the provider', who, t: reach > 1 ? to + ' · ' + ag.signedOn : ag.s === 'declined' ? to + ' declined' : ag.s === 'expired' ? 'Nobody signed in time' : ag.s === 'sent' ? to + ' · by ' + PH.fmtDate(ag.until) : to },
      { l: 'Countersigned', t: agDone ? PH.ME + ' · ' + ag.doneOn : PH.ME + ', PositiveHealth' }
    ].map((x, i) => Object.assign(x, { n: i + 1, done: i < reach, now: i === reach && ag.s !== 'none', bad: i === 1 && (ag.s === 'declined' || ag.s === 'expired') }));
    const countersign = () => {
      const modal = Vue.reactive({
        title: 'Countersign the agreement?', body: [to + ' has signed for ' + (f.legal || f.name) + '. Your signature completes the agreement and both sides get a copy.', 'This can’t be undone.'],
        confirm: 'Countersign', busyLabel: 'Signing…', busy: false, error: null,
        onConfirm: () => { modal.busy = true; setTimeout(() => { PH.store.ui.modal = null; setAg({ s: 'complete', doneOn: DAY }); PH.toast('Agreement complete. Both sides have a signed copy.', 'success'); }, PH.delay(1100)); }
      });
      PH.store.ui.modal = modal;
    };
    const cancel = () => {
      const modal = Vue.reactive({
        title: 'Cancel this signing request?', body: ['The link sent to ' + to + ' stops working. You can send a new one after changing the plan or the terms.'],
        confirm: 'Cancel request', busyLabel: 'Cancelling…', busy: false, error: null,
        onConfirm: () => { PH.store.ui.modal = null; setAg({ s: 'none', reminded: false }); PH.toast('Signing request cancelled.', 'info'); }
      });
      PH.store.ui.modal = modal;
    };
    const openSend = () => me.set({ drawer: { method: ag.method, busy: false } });
    const focusAg = () => Vue.nextTick(() => { const el = document.querySelector('#agreement .sec-foot .b1, #agreement .sec-foot .b2'); if (el) el.focus({ preventScroll: true }); });
    const closeSend = () => { me.set({ drawer: null }); focusAg(); };
    const terms = C && planOk ? [
      ['Parties', US + ' and ' + (f.legal || f.name)],
      ['Plan', C.P.name + ' · ' + plan.users + ' staff users'],
      ['Billing', C.cy.l + ' · Net ' + plan.net],
      ['Term', plan.term + (plan.term === 1 ? ' year' : ' years') + ' from ' + PH.fmtDay(plan.start)],
      ['Data', 'Processed under the DPDP Act 2023, stored in India'],
      ['Uptime', C.P.uptime + ' a month, with service credits']
    ] : [];
    const preview = () => me.set({ view: { title: 'Master Service Agreement', file: 'Version 3.2 with Data Processing Addendum · page 1 of 14', src: '', rows: terms, doc: true } });
    const drawer = st.drawer && {
      method: st.drawer.method, busy: st.drawer.busy, setMethod: (v) => me.set({ drawer: Object.assign({}, st.drawer, { method: v }) }), terms, preview,
      signers: [{ n: 1, name: to, sub: 'Signs for ' + f.name, i: PH.initials(to) }, { n: 2, name: PH.ME, sub: 'Countersigns for PositiveHealth', i: PH.initials(PH.ME) }],
      email: f.contact ? f.contact.email : '', until: PH.fmtDate(UNTIL),
      send: () => {
        if (st.drawer.busy) return;
        const method = st.drawer.method;
        me.set({ drawer: Object.assign({}, st.drawer, { busy: true }) });
        setTimeout(() => {
          me.set({ drawer: null });
          setAg({ s: 'sent', method, on: DAY, until: UNTIL, reminded: false });
          PH.toast('Agreement sent to ' + to + '.', 'success');
          focusAg();
        }, PH.delay(1000));
      }
    };
    const acts = {
      none: planOk ? { cta: 'Send for e-sign', go: openSend } : null,
      sent: { cta: ag.reminded ? 'Reminder sent' : 'Send a reminder', off: ag.reminded, soft: true, go: () => { setAg({ reminded: true }); PH.toast('Reminder sent to ' + to + '.', 'success'); }, also: 'Cancel request', alsoGo: cancel },
      signed: { cta: 'Countersign', go: countersign },
      complete: { cta: 'Download signed copy', soft: true, go: () => PH.soon('The signed PDF') },
      declined: { cta: 'Send again', go: openSend }, expired: { cta: 'Send again', go: openSend }
    }[ag.s];
    const note = {
      declined: { t: to + ' declined on ' + ag.signedOn + ': “Please change the payment terms to Net 45.”', link: 'Change the plan' },
      expired: { t: 'The link stopped working on ' + PH.fmtDate(ag.until) + ' and nobody had signed. Send a new one.' },
      none: planOk ? null : { t: 'The agreement is filled in from Plan and billing. Finish that step, then send it.', link: 'Open Plan and billing', calm: true }
    }[ag.s];

    /* ---------- Sections: neither has a form to save, so each is complete when its last item is ---------- */
    const isOpen = (k) => (st.open === 'all' ? !st.shut[k] : st.open === k);
    const sec = (k, done, status, summary) => ({ id: k, open: isOpen(k), done, status: { t: done ? 'Complete' : status[0], cls: done ? 'pl-ok' : status[1] }, showSum: !isOpen(k), summary, toggle: () => (st.open === 'all' ? me.set({ shut: Object.assign({}, st.shut, { [k]: !st.shut[k] }) }) : me.set({ open: st.open === k ? null : k })) });
    const leftN = need.length - okN;
    const page = PH.shell(me, {
      step: 'kyc', title: f.name, can: docsDone && agDone,
      left: docsDone && agDone ? 'Documents and agreement complete' : [leftN ? leftN + (leftN === 1 ? ' document' : ' documents') : '', agDone ? '' : 'agreement'].filter(Boolean).join(' and ').replace(/^a/, 'A') + ' left',
      check: () => {
        if (docsDone && agDone) return true;
        PH.toast(docsDone ? 'Both sides need to sign the agreement before Final review.' : 'Every required document needs to be verified before Final review.', 'warn');
        PH.scrollToSection(docsDone ? 'agreement' : 'docs', true);
        return false;
      }
    });
    return Object.assign(page, {
      docs: sec('docs', docsDone, back ? [back + ' sent back', 'pl-bad'] : [leftN + ' pending', 'pl-fill'], okN + ' of ' + need.length + ' required documents verified'),
      agr: sec('agreement', agDone, AG, 'Master Service Agreement and Data Processing Addendum'),
      rows, okN, needN: need.length, askAll: missing.length > 1 ? () => ask(missing) : null, askN: missing.length,
      toAgreement: () => PH.scrollToSection('agreement'), track, acts, note, terms, preview: terms.length ? preview : null, drawer, closeSend, methods: METHODS,
      agLine: terms.length ? [C.P.name, C.cy.l, plan.term + (plan.term === 1 ? ' year' : ' years')].join(' · ') : '',
      toPlan: () => PH.go(PH.stepHash(me.rid, 'plan')), view: st.view, closeView: () => me.set({ view: null })
    });
  }

  /* A file or the agreement, shown on a sheet of paper */
  PH.PaperView = {
    props: { d: Object, close: Function },
    mounted() { this.from = document.activeElement; this.$refs.x.focus(); },
    beforeUnmount() { if (this.from && this.from.isConnected) this.from.focus({ preventScroll: true }); },
    methods: { trap: PH.trapTab },
    template: `<div class="mback" @mousedown.self="close" @keydown.tab="trap"><div class="modal wide" role="dialog" aria-modal="true" aria-labelledby="pv-t">
<div class="mv-h"><div style="min-width:0"><h2 id="pv-t">{{ d.title }}</h2><span>{{ d.file }}</span></div><button type="button" ref="x" class="pp-x" aria-label="Close" @click="close"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div>
<div class="paper"><img v-if="d.src" :src="d.src" :alt="d.title" /><template v-else><b>{{ d.title }}</b><dl class="kv"><div v-for="r in d.rows" :key="r[0]"><dt>{{ r[0] }}</dt><dd>{{ r[1] }}</dd></div></dl><i v-for="w in [96, 100, 88, 100, 94, 60]" :key="w" :style="{width: w + '%'}"></i><i v-if="d.doc" v-for="w in [92, 99, 97, 45]" :key="'b' + w" :style="{width: w + '%'}"></i></template></div>
</div></div>`
  };

  PH.KycScreen = {
    name: 'KycScreen',
    components: { StepShell: PH.StepShell, SecCard: PH.SecCard, InfoTip: PH.InfoTip, CopyBtn: PH.CopyBtn, SideDrawer: PH.SideDrawer, Pick: PH.Pick, PaperView: PH.PaperView },
    template: `<step-shell :v="V" about="Collect the documents and get the agreement signed. You can do both at the same time.">
<sec-card :s="V.docs" :n="1" title="KYC documents" desc="Upload each file, or ask the provider for it" :ro="V.readOnly" :flash="V.flash">
<div class="rbox docs">
<div v-for="r in V.rows" :key="r.id" class="rrow" :id="'doc-' + r.id" role="group" :aria-label="r.name">
<div class="r-id"><span class="av sq" :class="{off: !r.ok}" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24"><path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6" /></svg></span>
<div class="ic-id"><b>{{ r.name }}<info-tip :about="r.name" :text="r.tip"></info-tip></b><span v-if="r.sub" :key="r.sub" data-fx>{{ r.sub }}</span></div></div>
<div class="d-no"><template v-if="r.hasNo"><span class="mono" :class="{none: !r.no}">{{ r.no || 'Number not added yet' }}</span><copy-btn v-if="r.no" icon-only :text="r.no" :what="r.what"></copy-btn></template></div>
<div class="d-act"><span class="pl" :class="r.cls" :key="r.pill" data-fx><span v-if="r.st === 'busy'" class="spin spin-d"></span>{{ r.pill }}</span>
<span class="d-btns">
<template v-if="!V.readOnly && r.canUp"><button v-if="r.ask" type="button" class="lnk" :aria-label="r.askText + ': ' + r.name" @click="r.ask">{{ r.askText }}</button>
<label class="b2 sm"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5M7 10l5-5 5 5M5 20h14" /></svg>{{ r.upText }}<input type="file" class="sr" accept=".pdf,.jpg,.jpeg,.png" :aria-label="r.upText + ' ' + r.name" @change="r.upload" /></label></template>
<span v-if="r.view" role="button" tabindex="0" class="cpy io" :aria-label="'View ' + r.name" title="View" @click="r.view" @keydown.enter.prevent="r.view" @keydown.space.prevent="r.view"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg></span>
<button v-if="r.remove && r.ok && !V.readOnly" type="button" class="pib del" :aria-label="'Remove ' + r.name" title="Remove" @click="r.remove"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" /></svg></button>
</span></div>
<div v-if="r.why" class="ferr d-why" data-fx>{{ r.why }}</div>
</div>
</div>
<template #foot><div v-if="!V.readOnly" class="sec-foot"><span class="foot-t">{{ V.okN }} of {{ V.needN }} required documents verified</span>
<div class="sec-acts"><button v-if="V.askAll" type="button" class="b2" @click="V.askAll">Request all {{ V.askN }} missing</button><button type="button" class="b1" @click="V.toAgreement">Go to agreement<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button></div></div><span v-else></span></template>
</sec-card>

<sec-card :s="V.agr" :n="2" title="Agreement" desc="The contract both sides sign online" :ro="V.readOnly" :flash="V.flash">
<div class="rbox"><div class="rrow ag">
<div class="r-id s2"><span class="av sq" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24"><path d="M7 3h7l5 5v13H7zM14 3v5h5M9.500 17c1.500-3 2.500-3 3 0 .8-1.500 1.700-1.500 3 0" /></svg></span>
<div class="ic-id"><b>Master Service Agreement<info-tip about="the agreement" text="Includes the Data Processing Addendum. The parties, plan, billing and term are filled in from the earlier steps."></info-tip></b><span>Version 3.2 · 14 pages<template v-if="V.agLine"> · {{ V.agLine }}</template></span></div></div>
<div class="d-act end"><span v-if="V.preview" role="button" tabindex="0" class="addb" @click="V.preview" @keydown.enter.prevent="V.preview" @keydown.space.prevent="V.preview"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>Preview</span></div>
</div></div>
<ol class="gr track"><li v-for="t in V.track" :key="t.n" :class="{done: t.done, now: t.now, bad: t.bad}" :aria-current="t.now ? 'step' : null"><span class="tr-n"><svg v-if="t.done" class="ic draw" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg><template v-else>{{ t.n }}</template></span><span class="tr-t"><b>{{ t.l }}</b><span>{{ t.t }}</span></span></li></ol>
<div v-if="V.note" class="note" :class="{warn: !V.note.calm}" :key="V.note.t" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.500h.01" /></svg><span>{{ V.note.t }}</span><button v-if="V.note.link && !V.readOnly" type="button" class="lnk" @click="V.toPlan">{{ V.note.link }}</button></div>
<template #foot><div v-if="V.acts && !V.readOnly" class="sec-foot"><span class="foot-t"></span><div class="sec-acts"><button v-if="V.acts.also" type="button" class="lnk" style="margin-right:4px" @click="V.acts.alsoGo">{{ V.acts.also }}</button><button type="button" :class="V.acts.soft ? 'b2' : 'b1'" :disabled="V.acts.off" @click="V.acts.go">{{ V.acts.cta }}</button></div></div><span v-else></span></template>
</sec-card>

<template #over><transition name="pd"><side-drawer v-if="V.drawer" title="Send for e-sign" :close="V.closeSend" :submit="V.drawer.send">
<div class="rbox"><div class="ag-doc"><span class="av sq" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24"><path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6" /></svg></span><div class="ic-id"><b>Master Service Agreement</b><span>Version 3.2 · 14 pages</span></div><button type="button" class="addb" @click="V.drawer.preview">Preview</button></div>
<dl class="kv"><div v-for="r in V.drawer.terms" :key="r[0]"><dt>{{ r[0] }}</dt><dd>{{ r[1] }}</dd></div></dl></div>
<div><div class="lb-r"><span class="lb">Signing order</span></div>
<ol class="signers"><li v-for="s in V.drawer.signers" :key="s.n"><span class="av" aria-hidden="true">{{ s.i }}</span><span class="ic-id"><b>{{ s.name }}</b><span>{{ s.sub }}</span></span><span class="tr-n">{{ s.n }}</span></li></ol></div>
<div><div class="lb-r"><span class="lb">Signature method</span><info-tip about="signature methods" :parts="[['Aadhaar e-sign', 'A one-time code to the phone linked to Aadhaar'], ['DSC token', 'A digital signature certificate on a USB key'], ['Electronic', 'A typed or drawn signature, confirmed by email']]"></info-tip></div>
<pick label="Signature method" :options="V.methods" :model-value="V.drawer.method" @update:model-value="V.drawer.setMethod"></pick></div>
<div class="note"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg><span>The link goes to <b>{{ V.drawer.email || 'the primary contact' }}</b> and works until {{ V.drawer.until }}. Reminders go out every 3 days.</span></div>
<template #foot><button type="button" class="lnk" @click="V.closeSend">Cancel</button><span class="pd-acts"><button type="submit" class="b1" :disabled="V.drawer.busy"><span v-if="V.drawer.busy" class="spin"></span>{{ V.drawer.busy ? 'Sending…' : 'Send for e-sign' }}</button></span></template>
</side-drawer></transition>
<transition name="modal"><paper-view v-if="V.view" :d="V.view" :close="V.closeView"></paper-view></transition></template>
</step-shell>`,
    setup() { const me = PH.stepSelf(); return { V: Vue.computed(() => vals(me)) }; }
  };

  const recap = (st, V) => ({
    rows: [['Documents', V.okN + ' of ' + V.needN + ' verified'], ['Agreement', V.agr.done ? 'Signed by both sides' : V.agr.status.t], ['Signatory', V.track[1].who]],
    groups: [
      ['Documents', V.rows.map((r) => [r.name, r.pill + (r.sub ? '\n' + r.sub : '')])],
      ['Agreement', [['Contract', 'Master Service Agreement, version 3.2\nWith the Data Processing Addendum']].concat(V.track.map((t) => [t.l, t.t]))]
    ]
  });

  PH.defineStep('kyc', {
    screen: 'KycScreen', scenarios: SCENARIOS, preset, page: vals, recap,
    def: (p) => { const k = PH.stageOf(p, 'kyc'); return p.isNew || k === 'todo' ? 'fresh' : k === 'done' ? 'complete' : k === 'blocked' ? 'rejected' : 'progress'; }
  });
})();
