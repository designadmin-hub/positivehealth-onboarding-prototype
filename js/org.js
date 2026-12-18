/* Organisation step: values for the template, ported from the canvas design and extended with prototype states. */
(function () {
  const OK = 'M8 12l3 3 5-6', BAD = 'M9 9l6 6M15 9l-6 6', WARN = 'M12 7v6M12 16.5h.01', INFO = 'M12 7v5l3 2';
  const C = { ok: '#12704B', warn: '#8A5A00', bad: '#B42318', info: '#4A5070' };
  const ICON = { ok: OK, warn: WARN, bad: BAD, info: INFO };
  const STEP_NAMES = ['Organisation', 'Facilities', 'Modules', 'Plan and billing', 'KYC', 'Final review'];
  const STEP_TXT = { done: 'Done', progress: 'In progress', overdue: 'Overdue', blocked: 'Blocked', todo: 'Not started', locked: 'Locked', after: 'After Modules' };
  const STEP_CLR = { done: '#12704B', overdue: '#9A4A00', blocked: '#B42318' };
  const SECTION_KEY = { identity: 'id', people: 'ppl', legal: 'leg', registration: 'reg', brand: 'br' };
  const SAVE_KEYS = ['v', 'addr', 'entity', 'gst', 'brand', 'logo'];
  const PINS = { '380060': ['Ahmedabad', 'Gujarat'], '390007': ['Vadodara', 'Gujarat'], '395007': ['Surat', 'Gujarat'], '400001': ['Mumbai', 'Maharashtra'], '560001': ['Bengaluru', 'Karnataka'], '600006': ['Chennai', 'Tamil Nadu'] };
  const STATES = { '07': 'Delhi', '24': 'Gujarat', '27': 'Maharashtra', '29': 'Karnataka', '32': 'Kerala', '33': 'Tamil Nadu', '36': 'Telangana' };
  const RESERVED = ['admin', 'www', 'app', 'api', 'login', 'demo', 'support', 'positivehealth'];
  const TAKEN = ['kd', 'kdhospital', 'kdhospitals', 'kd-hospital'];
  const REGION = { tz: 'Asia/Kolkata (IST, UTC+05:30)', cur: 'INR · Indian rupee (₹)', datef: 'DD MMM YYYY · 02 Dec 2026', timef: '12-hour · 2:30 PM', lang: 'English', numf: 'Indian · 12,34,567.89' };

  /* Field values a scenario starts from */
  PH.orgBase = function (p, empty) {
    if (empty) {
      return Object.assign({ orgName: p.isNew ? '' : p.name, orgType: p.orgType || 'Multi-speciality hospital', primary: 'sub', hosting: 'Shared SaaS', legalName: '', addr1: '', addr2: '', pin: '', city: '', state: '', pan: '', gstin: '', arn: '', idno: '' }, REGION);
    }
    return Object.assign({ orgName: p.name, orgType: p.orgType, primary: 'sub', hosting: 'Shared SaaS', legalName: p.legal, addr1: p.addr1, addr2: p.addr2, pin: p.pin, city: p.city, state: p.state, pan: p.pan, gstin: p.gstin, arn: '', idno: '' }, REGION);
  };

  /* Scenario presets */
  PH.ORG_SCENARIOS = [
    { id: 'progress', label: 'In progress', hint: 'One required section left: the company number is missing.' },
    { id: 'fresh', label: 'Just started', hint: 'Nothing filled in yet. Empty states for people and registrations.' },
    { id: 'complete', label: 'All sections complete', hint: 'Every check passes. Continue goes to the next step.' },
    { id: 'errors', label: 'Validation errors', hint: 'Taken web address, bad PAN, mismatched GSTIN, weak brand colour.' },
    { id: 'readonly', label: 'Submitted (read-only)', hint: 'Locked after submission, with an option to reopen.' }
  ];
  PH.orgPreset = function (name, p) {
    const s = { base: PH.orgBase(p, name === 'fresh'), v: {}, addr: p.slug, checked: true, checking: false, checkErr: false, entity: p.entity || 'pvt', gst: 'reg', brand: 'blue', inv1: 'notsent', inv2: 'expired', people: true, regs: true, jci: 'due', closed: {}, ro: false, pinNote: 'filled', copied: false, logo: null, logoName: '' };
    if (name === 'fresh') Object.assign(s, { addr: '', checked: false, people: false, regs: false, pinNote: 'typing' });
    if (name === 'complete' || name === 'readonly') Object.assign(s, { v: { idno: p.cin }, inv1: 'sent', inv2: 'accepted' });
    if (name === 'readonly') s.ro = true;
    if (name === 'errors') {
      const wrongState = p.state === 'Maharashtra' ? '24' : '27';
      Object.assign(s, { addr: 'kdhospitals', brand: 'custom', v: { pan: (p.pan || 'AABCK1234L').slice(0, 9), gstin: wrongState + (p.pan || 'AABCK1234L') + '1Z5', idno: 'U85110GJ2001' } });
    }
    return s;
  };
  PH.defaultOrgScenario = function (p) {
    if (p.isNew) return 'fresh';
    if (p.id === 'PRV-10048' || p.stages[0][0] !== 'done') return 'progress';
    return 'complete';
  };

  function suggest(name, p) {
    if (p.sugg && name === p.name) return p.sugg;
    const w = String(name || '').toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean);
    if (!w.length) return [];
    const ini = w.map((x) => x[0]).join('');
    const out = [ini.length >= 3 ? ini : w[0].slice(0, 12), w.slice(0, 3).join('-').slice(0, 30), (w[0] + (p.city ? '-' + p.city.toLowerCase() : '-health')).slice(0, 30)];
    return out.filter((x, i) => out.indexOf(x) === i && /^[a-z][a-z0-9-]{2,}$/.test(x));
  }
  const hhmm = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

  /* Autosave indicator */
  let saveTimer = null;
  PH.autosave = function () {
    const org = PH.store.org;
    if (org.state.ro) return;
    clearTimeout(saveTimer);
    org.save = 'saving';
    if (org.saveMode === 'saving') return;
    saveTimer = setTimeout(() => {
      if (org.saveMode === 'failed') org.save = 'failed';
      else { org.save = 'saved'; org.savedAt = hhmm(); }
    }, PH.delay(800));
  };

  PH.scrollToSection = function (id, flash) {
    const org = PH.store.org;
    const key = SECTION_KEY[id];
    if (key && org.state.closed && org.state.closed[key]) org.state.closed = Object.assign({}, org.state.closed, { [key]: false });
    Vue.nextTick(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: PH.store.proto.reduce ? 'auto' : 'smooth', block: 'start' });
      if (flash !== false) {
        org.flash = null;
        Vue.nextTick(() => { org.flash = id; setTimeout(() => { if (org.flash === id) org.flash = null; }, 1600); });
      }
    });
  };

  PH.orgVals = function () {
    const st = this.state;
    const set = (o) => this.setState(o);
    const org = PH.store.org;
    const p = org.provider;
    const D = st.base;
    const v = Object.assign({}, D, st.v || {});
    const UP = { pan: 1, gstin: 1, idno: 1, arn: 1 };
    const h = {};
    Object.keys(D).forEach((k) => {
      h[k] = (e) => {
        let val = e.target.value;
        if (UP[k]) val = val.toUpperCase().replace(/\s/g, '');
        const next = Object.assign({}, v, { [k]: val });
        let pinNote = st.pinNote || 'filled';
        if (k === 'pin') {
          const hit = PINS[val];
          if (hit) { next.city = hit[0]; next.state = hit[1]; pinNote = 'filled'; }
          else pinNote = val.length === 6 ? 'unknown' : 'typing';
        }
        if (k === 'city' || k === 'state') pinNote = 'edited';
        set({ v: next, pinNote: pinNote });
      };
    });
    const pn = !v.pin ? 'typing' : st.pinNote || 'filled';
    const pinMsg = pn === 'filled' ? 'City and state filled in from PIN ' + v.pin + '. Change them if they’re wrong.' : pn === 'unknown' ? 'We couldn’t find this PIN. Enter the city and state yourself.' : pn === 'typing' ? 'Enter a 6-digit PIN to fill in the city and state.' : 'City and state edited by hand.';
    const title = String(v.orgName || '').trim() || (p.isNew ? 'New provider' : p.name);

    /* Identity: web address */
    const addr = st.addr || '';
    const checked = !!st.checked, checking = !!st.checking, checkErr = !!st.checkErr;
    let fmt = 'ok';
    if (!addr) fmt = 'empty';
    else if (/[^a-z0-9-]/.test(addr)) fmt = 'chars';
    else if (addr.length < 3) fmt = 'short';
    else if (addr.length > 30) fmt = 'long';
    else if (!/^[a-z]/.test(addr)) fmt = 'start';
    else if (/-$/.test(addr) || /--/.test(addr)) fmt = 'hyphen';
    else if (RESERVED.indexOf(addr) > -1) fmt = 'reserved';
    const MSG = { chars: 'Use only lowercase letters, numbers and hyphens.', short: 'Use at least 3 characters.', long: 'Use 30 characters or fewer.', start: 'Start with a letter.', hyphen: 'Don’t end with a hyphen or use two in a row.', reserved: 'This name is reserved by PositiveHealth.' };
    const fmtOk = fmt === 'ok';
    const isTaken = TAKEN.indexOf(addr) > -1;
    const showAvail = fmtOk && checked && !isTaken && !checking;
    const showTaken = fmtOk && checked && isTaken && !checking;
    const identityDone = showAvail && !!String(v.orgName || '').trim();
    const loginHost = (fmtOk ? addr : 'your-address') + '.positivehealth.com';
    const checkAddr = () => {
      set({ checking: true, checkErr: false });
      PH.later(PH.delay(1100), () => {
        if (org.checkResult === 'error') set({ checking: false, checkErr: true, checked: false });
        else set({ checking: false, checked: true });
      });
    };

    /* Legal and tax */
    const entity = st.entity || 'pvt';
    const E = {
      pvt: ['cin', 'Corporate Identification Number (CIN)', '21 characters, from the certificate of incorporation.', 'e.g. U85110GJ2001PTC039876', 'Needed for a private limited company.', 'CIN'],
      pub: ['cin', 'Corporate Identification Number (CIN)', '21 characters, from the certificate of incorporation.', 'e.g. L85110GJ2001PLC039876', 'Needed for a public limited company.', 'CIN'],
      llp: ['llpin', 'LLP Identification Number (LLPIN)', '3 letters, a hyphen and 4 digits, e.g. AAB-1234.', 'e.g. AAB-1234', 'Needed for a limited liability partnership.', 'LLPIN'],
      trust: ['reg', 'Trust or society registration number', 'From the certificate issued by the state registrar.', 'e.g. E/12345/AHMEDABAD', 'Needed for a trust or society.', 'Registration number'],
      firm: ['none', '', '', '', 'Partnership firms have no company number. The partnership deed is collected in KYC.', ''],
      sole: ['none', '', '', '', 'Sole proprietorships have no company number. Proof of ownership is collected in KYC.', '']
    }[entity];
    const showId = E[0] !== 'none';
    const idRe = E[0] === 'cin' ? /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/ : E[0] === 'llpin' ? /^[A-Z]{3}-[0-9]{4}$/ : /.+/;
    const idEmpty = showId && !v.idno;
    const idBad = showId && !!v.idno && !idRe.test(v.idno);
    const idOk = showId && !!v.idno && idRe.test(v.idno);
    const gst = st.gst || 'reg';
    const g = v.gstin || '';
    const panOk = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(v.pan);
    const gstFmt = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g);
    const gState = STATES[g.slice(0, 2)] || 'unknown state';
    const panMatch = gstFmt && g.slice(2, 12) === v.pan;
    const stateMatch = gState.toLowerCase() === String(v.state || '').trim().toLowerCase();
    const tints = ['#FBEFD9', '#E3E8FB', '#DDF1E7', '#ECE7FA', '#FBEFD9'];
    const gParts = [[g.slice(0, 2), 'State · ' + gState], [g.slice(2, 12), 'PAN'], [g.charAt(12), 'Entity no.'], [g.charAt(13), 'Default'], [g.charAt(14), 'Check']].map((x, i) => ({ t: x[0] || '–', l: x[1], bg: tints[i] }));
    const gstOk = gstFmt && panMatch && stateMatch;
    const legalDone = panOk && (gst !== 'reg' || gstOk) && (!showId || idOk) && !!String(v.legalName || '').trim();

    /* Collapsible sections */
    const closed = st.closed || {};
    const tog = (k) => () => set({ closed: Object.assign({}, closed, { [k]: !closed[k] }) });
    const rot = (k) => (closed[k] ? 'rotate(0deg)' : 'rotate(180deg)');

    /* Brand */
    const B = [
      { id: 'blue', name: 'Clinical Blue', hex: '#3743B5', ratio: '8.0:1', pass: true },
      { id: 'teal', name: 'Calm Teal', hex: '#0D7D72', ratio: '5.0:1', pass: true },
      { id: 'ocean', name: 'Ocean', hex: '#0A6E9E', ratio: '5.6:1', pass: true },
      { id: 'slate', name: 'Slate', hex: '#34405A', ratio: '10.4:1', pass: true },
      { id: 'violet', name: 'Violet', hex: '#6D3BC4', ratio: '6.8:1', pass: true },
      { id: 'coral', name: 'Warm Coral', hex: '#B8481A', ratio: '5.3:1', pass: true },
      { id: 'custom', name: 'Custom #E9A23B', hex: '#E9A23B', ratio: '2.2:1', pass: false }
    ];
    const brandId = st.brand || 'blue';
    const cur = B.filter((b) => b.id === brandId)[0] || B[0];
    const swatches = B.map((b) => Object.assign({}, b, { pick: () => set({ brand: b.id }), sel: b.id === brandId, ring: b.id === brandId ? '0 0 0 2px #1B1F3B' : '0 0 0 1px #E2E5EF', rc: b.pass ? '#5A6080' : '#B42318', verdict: b.pass ? 'AA' : 'Fails' }));

    /* People */
    const fac = p.fac || ['Main facility'];
    const fac1 = fac[0], fac12 = fac.slice(0, 2).join(', ');
    const mail = (n) => n.toLowerCase().replace(/^dr\s+/, '').replace(/[^a-z ]/g, '').split(' ').join('.') + '@' + p.domain;
    const hasPeople = st.people !== false;
    const contacts = hasPeople ? p.ppl.c.map((c, i) => ({ name: c[0], ini: PH.initials(c[0]), title: c[1], phone: c[2], email: mail(c[0]), primary: i === 0, role: i === 0 ? 'Primary contact' : 'Billing contact' })) : [];
    const sendInv = (k, name) => () => {
      set({ [k]: 'sending' });
      PH.later(PH.delay(1000), () => { set({ [k]: 'sent' }); PH.toast('Invitation sent to ' + name + '.', 'success'); });
    };
    const admins = hasPeople ? p.ppl.a.map((a, i) => {
      const k = 'inv' + (i + 1);
      return { name: a[0], ini: PH.initials(a[0]), title: a[1], email: mail(a[0]), primary: i === 0, access: i === 0 ? 'Organisation administrator' : 'Facility administrator', fac: i === 0 ? 'All facilities' : fac12, inv: st[k] || 'notsent', send: sendInv(k, a[0]) };
    }) : [];
    const peopleDone = hasPeople;

    /* Registration and accreditation */
    const hasRegs = st.regs !== false;
    const jci = st.jci || 'due';
    const JCI = { valid: ['15 Feb 2028', '', ''], due: ['15 Feb 2027', 'Renewal due in 75 days', '#8A5A00'], expired: ['15 Nov 2026', 'Expired 17 days ago', '#B42318'] }[jci];
    const coverage = fac.map((f, i) => ({
      name: f,
      badges: i === 0 ? [{ t: 'NABH', cls: 'pl-ok' }, jci === 'expired' ? { t: 'JCI expired', cls: 'pl-bad' } : { t: 'JCI', cls: 'pl-ok' }] : i === 1 ? [{ t: 'NABH', cls: 'pl-ok' }] : [{ t: 'Not accredited', cls: 'pl-grey' }]
    }));
    const regDone = hasRegs;

    /* Progress */
    const done = { identity: identityDone, people: peopleDone, legal: legalDone, registration: regDone };
    const doneCount = Object.keys(done).filter((k) => done[k]).length;
    const left = 4 - doneCount;
    const readOnly = !!st.ro;
    const sections = [['Identity', 'identity', false], ['People', 'people', false], ['Legal and tax', 'legal', false], ['Registration and accreditation', 'registration', false], ['Brand and region', 'brand', true]].map((x) => {
      const isDone = !x[2] && done[x[1]];
      return { name: x[0], href: '#' + x[1], done: isDone, opt: x[2], todo: !isDone && !x[2], right: x[2] ? 'Optional' : isDone ? 'Complete' : 'To fill', rc: x[2] ? '#5A6080' : isDone ? '#12704B' : '#9A4A00', go: () => PH.scrollToSection(x[1]) };
    });

    const checks = [];
    checks.push(identityDone ? ['ok', loginHost + ' is available'] : showTaken ? ['bad', addr + '.positivehealth.com is taken'] : ['warn', 'Web address not confirmed yet']);
    if (!hasPeople) checks.push(['warn', 'Add a primary contact and an administrator']);
    checks.push(panOk ? ['ok', 'PAN format is valid'] : v.pan ? ['bad', 'PAN format looks wrong'] : ['warn', 'PAN still needed']);
    if (gst === 'reg') {
      if (!g) checks.push(['warn', 'GSTIN still needed']);
      else {
        checks.push(panMatch ? ['ok', 'GSTIN contains the same PAN'] : ['bad', 'GSTIN doesn’t contain this PAN']);
        checks.push(stateMatch ? ['ok', 'GSTIN state code matches ' + v.state] : ['bad', 'GSTIN is for ' + gState + ', not ' + (v.state || 'the address state')]);
      }
    } else if (gst === 'none') checks.push(['info', 'No GSTIN: non-registration declared in KYC']);
    else checks.push(['warn', 'GSTIN to be added once issued']);
    if (showId) checks.push(idOk ? ['ok', E[5] + ' format is valid'] : idBad ? ['bad', E[5] + ' format looks wrong'] : ['warn', E[5] + ' still needed']);
    else checks.push(['ok', 'No company number needed for this entity type']);
    if (!hasRegs) checks.push(['warn', 'Add at least one registration']);
    else if (jci === 'expired') checks.push(['warn', 'JCI accreditation expired on 15 Nov 2026']);
    if (!cur.pass) checks.push(['bad', 'Brand colour fails contrast, so it won’t be saved']);
    checks.push(['info', 'Legal details, registrations and accreditations are verified in KYC']);

    /* Stepper */
    const owners = [PH.firstName(p.lead), PH.firstName(p.lead), 'Vikram', 'Kavya', 'Arjun', PH.firstName(p.lead)];
    const steps = STEP_NAMES.map((name, i) => {
      if (i === 0) {
        const sub = (readOnly ? 'Submitted' : left === 0 ? 'Ready to continue' : 'In progress') + ' · ' + owners[0];
        return { name, sub, kind: 'cur', current: true, color: '#3B44B0', go: () => window.scrollTo({ top: 0, behavior: PH.store.proto.reduce ? 'auto' : 'smooth' }) };
      }
      const s = (p.stages[i] || ['todo'])[0];
      const kind = s === 'done' ? 'done' : s === 'locked' ? 'locked' : s === 'todo' || s === 'after' ? 'todo' : 'act';
      const go = s === 'locked' ? () => PH.toast('Final review unlocks once every other step is done.', 'info') : () => PH.soon('The ' + name + ' step');
      return { name, sub: STEP_TXT[s] + ' · ' + owners[i], kind, current: false, color: STEP_CLR[s] || '#5A6080', go };
    });

    const firstTodo = ['identity', 'people', 'legal', 'registration'].find((k) => !done[k]);
    const sectionName = { identity: 'Identity', people: 'People', legal: 'Legal and tax', registration: 'Registration and accreditation' };

    return {
      p, title, v, h, pinMsg,
      addr, onAddr: (e) => set({ addr: e.target.value.toLowerCase(), checked: false, checkErr: false }),
      checkAddr, checking, cantCheck: !fmtOk || checked || checking,
      fmtEmpty: fmt === 'empty', fmtBad: !fmtOk && fmt !== 'empty', fmtMsg: MSG[fmt] || '', fmtOk,
      showAvail, showTaken, showUnchecked: fmtOk && !checked && !checking && !checkErr, showChecking: checking, showCheckErr: fmtOk && checkErr && !checking,
      webBorder: (!fmtOk && fmt !== 'empty') || showTaken || (checkErr && !checking) ? '#C2352B' : '#CDD2E0',
      sugg: suggest(v.orgName, p).map((x) => ({ s: x, pick: () => set({ addr: x, checked: false, checkErr: false }) })),
      loginHost, identityDone, identityTodo: !identityDone,
      copied: !!st.copied,
      copy: () => {
        try { navigator.clipboard.writeText('https://' + loginHost); } catch (e) { /* clipboard blocked */ }
        set({ copied: true });
        setTimeout(() => set({ copied: false }), 1600);
      },
      contacts, admins, peopleDone,
      entity, onEntity: (e) => set({ entity: e.target.value }),
      showId, noId: !showId, idLabel: E[1], idHint: E[2], idPh: E[3], idNeed: E[4],
      idEmpty, idBad, idOk, idBorder: idBad ? '#C2352B' : idEmpty ? '#E3B66B' : '#CDD2E0',
      panBad: !!v.pan && !panOk, panBorder: !v.pan || panOk ? '#CDD2E0' : '#C2352B', gstBorder: !g || gstFmt ? '#CDD2E0' : '#C2352B',
      gstReg: gst === 'reg', gstNone: gst === 'none', gstPending: gst === 'pending',
      setGstReg: () => set({ gst: 'reg' }), setGstNone: () => set({ gst: 'none' }), setGstPending: () => set({ gst: 'pending' }),
      gParts,
      panMatchColor: panMatch ? C.ok : C.bad, panMatchIcon: panMatch ? OK : BAD, panMatchText: panMatch ? 'Contains the same PAN as above' : 'Doesn’t contain the PAN above',
      stateMatchColor: stateMatch ? C.ok : C.bad, stateMatchIcon: stateMatch ? OK : BAD,
      stateMatchText: stateMatch ? 'State code ' + g.slice(0, 2) + ' matches ' + v.state + ' in the registered address' : 'State code is for ' + gState + ', but the registered address is in ' + (v.state || 'no state yet'),
      legalDone, legalTodo: !legalDone,
      hasRegs, regDone, jci, jciUntil: JCI[0], jciNote: JCI[1], jciNoteColor: JCI[2], coverage, fac1, fac12, ceNo: p.ce,
      oId: !closed.id, tId: tog('id'), rId: rot('id'),
      oPpl: !closed.ppl, tPpl: tog('ppl'), rPpl: rot('ppl'),
      oLeg: !closed.leg, tLeg: tog('leg'), rLeg: rot('leg'),
      oReg: !closed.reg, tReg: tog('reg'), rReg: rot('reg'),
      oBr: !closed.br, tBr: tog('br'), rBr: rot('br'),
      swatches, brandHex: cur.hex, brandName: cur.name, brandRatio: cur.ratio, brandPass: cur.pass, brandFail: !cur.pass,
      resetBrand: () => set({ brand: 'blue' }),
      logo: st.logo, logoName: st.logoName,
      onLogo: (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        if (f.size > 2 * 1024 * 1024) { PH.toast('That file is over 2 MB. Choose a smaller logo.', 'error'); return; }
        const r = new FileReader();
        r.onload = () => set({ logo: r.result, logoName: f.name });
        r.readAsDataURL(f);
      },
      doneCount, donePct: (doneCount * 25) + '%',
      leftText: left === 0 ? 'All required sections complete' : left + (left === 1 ? ' section' : ' sections') + ' left to fill',
      sections,
      checks: checks.map((c) => ({ t: c[1], color: C[c[0]], icon: ICON[c[0]] })),
      steps,
      stagePill: readOnly ? { t: 'Submitted', cls: 'pl-ind' } : left === 0 ? { t: 'Ready to continue', cls: 'pl-ok' } : { t: 'In progress', cls: 'pl-ind' },
      dueText: readOnly ? 'Submitted by ' + p.lead + ' · Mon 30 Nov' : p.lead + ' · due Fri 4 Dec · 2 days left',
      readOnly, flash: org.flash,
      save: org.save, savedAt: org.savedAt,
      canContinue: left === 0,
      cont: () => {
        if (left > 0) {
          PH.toast('Finish ' + sectionName[firstTodo] + ' to continue.', 'warn');
          PH.scrollToSection(firstTodo);
          return;
        }
        if (!cur.pass) {
          PH.toast('Pick a brand colour that passes contrast, or reset it, to continue.', 'warn');
          PH.scrollToSection('brand');
          return;
        }
        PH.toast(title + ': Organisation is complete. The Facilities step isn’t part of this prototype, so you’re back on the list.', 'success');
        PH.go('#/onboarding');
      },
      saveDraft: () => {
        if (org.saveMode === 'failed') { org.save = 'failed'; PH.toast('Couldn’t save the draft. Check your connection.', 'error'); return; }
        org.save = 'saving';
        PH.later(PH.delay(600), () => { org.save = 'saved'; org.savedAt = hhmm(); PH.toast('Draft saved.', 'success'); });
      },
      retrySave: () => {
        org.saveMode = 'auto';
        org.save = 'saving';
        PH.later(PH.delay(900), () => { org.save = 'saved'; org.savedAt = hhmm(); PH.toast('All changes saved.', 'success'); });
      },
      reopen: () => { set({ ro: false }); PH.toast('Step reopened. Meghna Pillai, the reviewer, has been told.', 'info'); },
      backToList: () => PH.go('#/onboarding'),
      soon: (label) => PH.soon(label)
    };
  };

  PH.OrgScreen = {
    name: 'OrgScreen',
    template: PH.orgTemplate,
    setup() {
      const org = PH.store.org;
      const self = {
        get state() { return org.state; },
        setState(o) {
          Object.assign(org.state, o);
          if (Object.keys(o).some((k) => SAVE_KEYS.indexOf(k) > -1)) PH.autosave();
        }
      };
      const V = Vue.computed(() => PH.orgVals.call(self));
      return { V };
    }
  };
})();
