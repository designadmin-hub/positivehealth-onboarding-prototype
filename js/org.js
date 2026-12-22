/* Organisation step: values for the template (V.*), section accordion and validation. */
(function () {
  const STEP_NAMES = ['Organisation', 'Facilities', 'Modules', 'Plan and billing', 'KYC', 'Final review'];
  const ORDER = ['identity', 'people', 'legal', 'registration', 'brand'];
  const LAST = ORDER[ORDER.length - 1];
  const REQUIRED = ['identity', 'people', 'legal', 'registration'];
  const NAMES = { identity: 'Identity', people: 'People', legal: 'Legal and tax', registration: 'Accreditation', brand: 'Brand and region' };
  const SAVE_KEYS = ['v', 'addr', 'entity', 'idp', 'gst', 'brand', 'custom', 'logo', 'ppl', 'ce', 'acc', 'certs', 'confirmed'];
  const PINS = { '380060': ['Ahmedabad', 'Gujarat'], '390007': ['Vadodara', 'Gujarat'], '395007': ['Surat', 'Gujarat'], '400001': ['Mumbai', 'Maharashtra'], '560001': ['Bengaluru', 'Karnataka'], '600006': ['Chennai', 'Tamil Nadu'] };
  const RESERVED = ['admin', 'www', 'app', 'api', 'login', 'demo', 'support', 'positivehealth'];
  const TAKEN = ['kd', 'kdhospital', 'kdhospitals', 'kd-hospital'];
  const REGION = { tz: 'Asia/Kolkata (IST, UTC+05:30)', cur: 'INR · Indian rupee (₹)', datef: 'DD MMM YYYY · 02 Dec 2026', timef: '12-hour · 2:30 PM', lang: 'English', numf: 'Indian · 12,34,567.89' };
  const ENTITY_LABEL = { pvt: 'Private limited company', pub: 'Public limited company', llp: 'LLP', firm: 'Partnership firm', trust: 'Trust or society', sole: 'Sole proprietorship' };

  /* GST state codes */
  PH.GST_STATES = [['01', 'Jammu and Kashmir'], ['02', 'Himachal Pradesh'], ['03', 'Punjab'], ['04', 'Chandigarh'], ['05', 'Uttarakhand'], ['06', 'Haryana'], ['07', 'Delhi'], ['08', 'Rajasthan'], ['09', 'Uttar Pradesh'], ['10', 'Bihar'], ['18', 'Assam'], ['19', 'West Bengal'], ['20', 'Jharkhand'], ['21', 'Odisha'], ['22', 'Chhattisgarh'], ['23', 'Madhya Pradesh'], ['24', 'Gujarat'], ['27', 'Maharashtra'], ['29', 'Karnataka'], ['30', 'Goa'], ['32', 'Kerala'], ['33', 'Tamil Nadu'], ['34', 'Puducherry'], ['36', 'Telangana'], ['37', 'Andhra Pradesh']];
  const STATE_BY_CODE = {};
  PH.GST_STATES.forEach((s) => { STATE_BY_CODE[s[0]] = s[1]; });
  const codeFor = (state) => (PH.GST_STATES.find((s) => s[1].toLowerCase() === String(state || '').trim().toLowerCase()) || [''])[0];

  /* Colour contrast (WCAG 2): white text on the brand colour */
  const lum = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255].map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); })
      .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
  };
  PH.contrast = (hex) => 1.05 / (lum(hex) + 0.05);
  const fmtRatio = (r) => (Math.floor(r * 10) / 10).toFixed(1) + ':1';
  const toHex = (r, g, b) => '#' + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('').toUpperCase();
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const darker = (hex) => {
    const [r, g, b] = rgb(hex);
    for (let f = 0.97; f > 0.1; f -= 0.01) { const h = toHex(r * f, g * f, b * f); if (PH.contrast(h) >= 4.5) return h; }
    return '#34405A';
  };
  const tint = (hex, t) => { const [r, g, b] = rgb(hex); return toHex(r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t); };
  const isHex = (s) => /^#[0-9A-F]{6}$/i.test(s || '');
  const PRESETS = [
    { id: 'blue', name: 'Clinical Blue', hex: '#3743B5' },
    { id: 'teal', name: 'Calm Teal', hex: '#0D7D72' },
    { id: 'ocean', name: 'Ocean', hex: '#0A6E9E' },
    { id: 'slate', name: 'Slate', hex: '#34405A' },
    { id: 'violet', name: 'Violet', hex: '#6D3BC4' },
    { id: 'coral', name: 'Warm Coral', hex: '#B8481A' }
  ];

  /* Field values a scenario starts from */
  PH.orgBase = function (p, empty) {
    const pan = empty ? '' : (p.pan || '');
    const g = empty ? '' : (p.gstin || '');
    return Object.assign({
      orgName: empty && p.isNew ? '' : p.name, orgType: p.orgType || 'Multi-speciality hospital', primary: 'sub', hosting: 'Shared SaaS',
      legalName: empty ? '' : p.legal, addr1: empty ? '' : p.addr1, addr2: empty ? '' : p.addr2, pin: empty ? '' : p.pin, city: empty ? '' : p.city, state: empty ? '' : p.state,
      panA: pan.slice(0, 5), panB: pan.slice(5, 9), panC: pan.slice(9, 10),
      gstState: '', gstEnt: g.charAt(12), gstChk: g.charAt(14), arn: ''
    }, REGION);
  };

  /* Company numbers in separate boxes, like the PAN. A CIN reads: listed or not, industry, state, year, company type, registration number. */
  const AZ = /[^A-Z]/g, NUM = /[^0-9]/g;
  const ID_PARTS = {
    cin: [
      { max: 1, bad: /[^LU]/g, cap: 'L or U', d: 'Listed or not listed', name: 'the first letter', hint: 'A CIN starts with L (listed) or U (not listed).', ph: 'U', flex: '2.2 1 0' },
      { max: 5, bad: NUM, cap: 'Industry code', d: '5 digits', name: 'the industry code', hint: 'The industry code is 5 digits.', ph: '00000', flex: '4.8 1 0' },
      { max: 2, bad: AZ, cap: 'State', d: '2 letters, like GJ', name: 'the state', hint: 'The state is 2 letters, like GJ.', ph: 'GJ', flex: '3 1 0' },
      { max: 4, bad: NUM, cap: 'Year', d: '4 digits', name: 'the year', hint: 'The year is 4 digits.', ph: '0000', flex: '3.3 1 0' },
      { max: 3, bad: AZ, cap: 'Type', d: '3 letters, like PTC', name: 'the company type', hint: 'The company type is 3 letters, like PTC.', ph: 'PTC', flex: '2.7 1 0' },
      { max: 6, bad: NUM, cap: 'Registration no.', d: '6 digits', name: 'the registration number', hint: 'The registration number is 6 digits.', ph: '000000', flex: '4 1 0' }
    ],
    llpin: [
      { max: 3, bad: AZ, cap: 'First part', d: '3 letters', name: 'the 3 letters', hint: 'An LLPIN starts with 3 letters.', ph: 'AAB', flex: '3 1 0' },
      { max: 4, bad: NUM, cap: 'Second part', d: '4 digits', name: 'the 4 digits', hint: 'The last part is 4 digits.', ph: '0000', flex: '4 1 0' }
    ]
  };
  const ID_KIND = { pvt: 'cin', pub: 'cin', llp: 'llpin', trust: 'reg' };
  const splitId = (kind, s) => {
    if (kind === 'reg') return [s];
    let i = 0;
    const clean = String(s || '').replace(/[^A-Z0-9]/g, '');
    return ID_PARTS[kind].map((x) => clean.slice(i, (i += x.max)));
  };

  /* ---------- People ---------- */
  const CONTACT_ROLES = ['Hospital Director', 'Medical Director', 'Chief Executive', 'Operations Head', 'Finance Manager', 'IT Manager', 'Front Office Manager'];
  const ADMIN_ROLES = ['Organisation admin', 'Facility admin'];
  let pid = 0;
  const blankPerson = () => ({ id: 'p' + (++pid), f: '', m: '', l: '', role: '', email: '', phone: '' });
  const makePerson = (name, role, phone, domain) => {
    const w = name.replace(/^Dr\s+/, '').split(' ');
    return Object.assign(blankPerson(), { f: w[0], m: w.slice(1, -1).join(' '), l: w.length > 1 ? w[w.length - 1] : '', role, phone, email: w.join('.').toLowerCase() + '@' + domain });
  };
  /* One contact and two administrator rows are always there to type into. pc and pa are the starred (primary) rows. */
  PH.orgPeople = function (p, filled) {
    const c = filled ? p.ppl.c.map((x) => makePerson(x[0], x[1], x[2], p.domain)) : [blankPerson()];
    const a = filled ? p.ppl.a.map((x, i) => makePerson(x[0], ADMIN_ROLES[i], ['+91 97240 XXXXX', '+91 98790 XXXXX'][i], p.domain)) : [blankPerson(), blankPerson()];
    return { c, a, pc: c[0].id, pa: a[0].id, same: false };
  };
  /* Rows shown as fields. Everyone else shows as a card. */
  PH.orgPeopleOpen = (ppl, filled) => (filled ? {} : { [ppl.c[0].id]: true, [ppl.a[0].id]: true, [ppl.a[1].id]: true });
  const isBlank = (r) => !['f', 'm', 'l', 'role', 'email', 'phone'].some((k) => String(r[k] || '').trim());
  const fullName = (r) => [r.f, r.m, r.l].map((x) => String(x || '').trim()).filter(Boolean).join(' ');
  /* 10 digits after the country code. Sample numbers hide their last five digits with X. */
  const digits = (s) => {
    const d = String(s || '').replace(/[\s()-]/g, '').toUpperCase();
    return d.startsWith('+91') ? d.slice(3) : d.length === 12 && d.startsWith('91') ? d.slice(2) : d.length === 11 && d.charAt(0) === '0' ? d.slice(1) : d;
  };
  const phoneOk = (s) => /^[6-9][0-9X]{9}$/.test(digits(s));
  const personErrors = (r) => {
    const x = {}, f = String(r.f || '').trim(), l = String(r.l || '').trim();
    if (!f || !l) x.name = !f && !l ? 'Enter the first and last name.' : !f ? 'Enter the first name.' : 'Enter the last name.';
    if (!r.role) x.role = 'Choose a role.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(r.email || '').trim())) x.email = r.email ? 'Enter a full email, like name@hospital.com.' : 'Enter an email.';
    if (!phoneOk(r.phone)) x.phone = r.phone ? 'Enter all 10 digits.' : 'Enter a phone number.';
    return x;
  };

  /* ---------- Accreditation ---------- */
  const ACC_TYPES = ['NABH', 'JCI'];
  PH.JCI_DATES = { valid: '2028-02-15', due: '2027-02-15', expired: '2026-11-15' };
  PH.orgCerts = (jci) => ({ NABH: { no: 'NABH H-2019-0457', until: '2027-06-30' }, JCI: { no: 'JCI-2021-0884', until: PH.JCI_DATES[jci || 'due'] } });
  PH.expiry = function (until) {
    if (!until) return { k: '', t: '' };
    const n = PH.daysFromToday(until), d = Math.abs(n) + (Math.abs(n) === 1 ? ' day' : ' days');
    return n < 0 ? { k: 'expired', t: 'Expired ' + d + ' ago. Ask for the renewed certificate.' } : n <= 90 ? { k: 'due', t: n ? 'Renewal due in ' + d + '.' : 'Expires today.' } : { k: 'valid', t: '' };
  };

  /* Scenario presets */
  PH.ORG_SCENARIOS = [
    { id: 'progress', label: 'In progress', hint: 'Three sections done. Legal and tax is open: the company number is missing.' },
    { id: 'fresh', label: 'Just started', hint: 'Nothing filled in yet. Identity is open, and every section has empty fields to fill.' },
    { id: 'identity', label: 'First section filled', hint: 'Identity is saved. People is open next, and the other sections are still empty.' },
    { id: 'filled', label: 'All fields correct', hint: 'Every field filled in and valid. All sections are open so you can check each value.' },
    { id: 'complete', label: 'All sections complete', hint: 'Every section saved and collapsed to a summary. Continue goes to the next step.' },
    { id: 'errors', label: 'Validation errors', hint: 'Taken web address, incomplete email and phone, bad PAN and CIN, wrong GST state, missing certificate number, weak brand colour.' },
    { id: 'readonly', label: 'Submitted (read-only)', hint: 'Locked after submission, with an option to reopen.' }
  ];
  /* A new provider has no details until someone types them, so filled-in scenarios borrow its sample values */
  PH.orgSource = (p, filled) => (p && p.isNew && filled && p.sample ? Object.assign({}, p, p.sample) : p);
  PH.orgPreset = function (name, prov) {
    const filled = name !== 'fresh', first = name === 'identity';
    const p = PH.orgSource(prov, filled);
    const all = { identity: true, people: true, legal: true, registration: true, brand: true };
    /* "First section filled" keeps the Identity details and leaves the rest empty */
    const rest = filled && !first;
    const base = PH.orgBase(p, !rest);
    if (first) base.orgName = p.name;
    const entity = p.entity || 'pvt', kind = ID_KIND[entity];
    const id = (s) => (kind ? { [kind]: splitId(kind, s) } : {});
    const ppl = PH.orgPeople(p, rest);
    const s = {
      base, filled, v: {}, addr: p.slug, checked: true, checking: false, checkErr: false,
      entity, idp: {}, gst: 'reg', brand: 'blue', custom: '', hexDraft: null,
      inv1: 'notsent', inv2: rest ? 'expired' : 'notsent', ppl, pedit: PH.orgPeopleOpen(ppl, rest), ptried: {},
      ce: rest ? p.ce : '', acc: rest ? ACC_TYPES.slice() : [], certs: rest ? PH.orgCerts('due') : {}, regForm: !rest, regQuiet: false, regSnap: null,
      open: null, shut: {}, confirmed: {}, tried: {}, tries: {}, skipped: {},
      ro: false, pinNote: rest ? 'filled' : 'typing', copied: false, logo: null, logoName: '', segHint: null
    };
    if (name === 'progress') Object.assign(s, { confirmed: { identity: true, people: true, registration: true }, open: 'legal' });
    if (name === 'fresh') Object.assign(s, { addr: '', checked: false, open: 'identity' });
    if (first) Object.assign(s, { confirmed: { identity: true }, open: 'people' });
    /* Every field valid: the CIN is filled in, invitations accepted, the JCI certificate current, and every section open to review */
    if (name === 'filled') Object.assign(s, { idp: id(p.cin), inv1: 'accepted', inv2: 'accepted', certs: PH.orgCerts('valid'), confirmed: Object.assign({}, all), open: 'all' });
    if (name === 'complete' || name === 'readonly') Object.assign(s, { idp: id(p.cin), inv1: 'sent', inv2: 'accepted', confirmed: Object.assign({}, all) });
    if (name === 'readonly') s.ro = true;
    if (name === 'errors') {
      const wrong = codeFor(p.state) === '27' ? '24' : '27';
      Object.assign(s, {
        addr: 'kdhospitals', brand: 'custom', custom: '#E9A23B',
        v: { panC: '', gstState: wrong }, idp: id(kind === 'cin' ? p.cin.slice(0, 12) : ''),
        tried: { identity: true, people: true, legal: true, registration: true }, open: 'identity'
      });
      s.ppl.c[1].phone = '+91 99090';
      s.ppl.a[1].email = s.ppl.a[1].email.split('@')[0] + '@';
      s.certs.NABH.no = '';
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
  const trim = (x) => String(x || '').trim();
  const plural = (n, w) => (n === 0 ? 'No ' + w + 's' : n + ' ' + w + (n === 1 ? '' : 's'));
  const smooth = () => (PH.store.proto.reduce ? 'auto' : 'smooth');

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

  /* Open one section (closing the others) and bring it into view once the accordion settles */
  PH.scrollToSection = function (id, flash) {
    const org = PH.store.org;
    /* With every section open ("all"), only reopen this one if it was closed by hand; the rest stay open */
    const all = org.state.open === 'all';
    const shut = org.state.shut || {};
    const wasOpen = all ? !shut[id] : org.state.open === id;
    if (all) org.state.shut = Object.assign({}, shut, { [id]: false });
    else org.state.open = id;
    const isOpen = () => (org.state.open === 'all' ? !(org.state.shut || {})[id] : org.state.open === id);
    const go = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: smooth(), block: 'start' });
        /* On a slow device the other section may still be closing: if the header ends up above the fold, bring it back */
        setTimeout(() => { if (isOpen() && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: smooth(), block: 'start' }); }, 700);
      }
      if (flash) {
        org.flash = null;
        Vue.nextTick(() => { org.flash = id; setTimeout(() => { if (org.flash === id) org.flash = null; }, 1600); });
      }
    };
    /* Scroll once the accordion has finished resizing, so the page height is final */
    Vue.nextTick(() => {
      if (wasOpen || PH.store.proto.reduce) { go(); return; }
      const body = document.getElementById('b-' + id);
      let fired = false;
      const once = () => { if (fired) return; fired = true; if (body) body.removeEventListener('transitionend', onEnd); go(); };
      const onEnd = (ev) => { if (ev.target === body && ev.propertyName === 'grid-template-rows') once(); };
      if (body) body.addEventListener('transitionend', onEnd);
      setTimeout(once, 900);
    });
  };

  let hintTimer = null;

  PH.orgVals = function () {
    const st = this.state;
    const set = (o) => this.setState(o);
    const org = PH.store.org;
    const p = PH.orgSource(org.provider, st.filled);
    const D = st.base;
    const isOpen = (k) => (st.open === 'all' ? !(st.shut || {})[k] : st.open === k);
    const v = Object.assign({}, D, st.v || {});
    const conf = st.confirmed || {};
    const show = (k) => !!(st.tried && st.tried[k]) || !!conf[k];

    /* Plain field handlers */
    const UP = { arn: 1 };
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
    const pinMsg = pn === 'unknown' ? 'We couldn’t find this PIN. Enter the city and state yourself.' : '';
    const title = trim(v.orgName) || (p.isNew ? 'New provider' : p.name);

    /* ---------- Identity ---------- */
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
    const loginHost = (fmtOk ? addr : 'your-address') + '.positivehealth.com';
    const checkAddr = () => {
      set({ checking: true, checkErr: false });
      PH.later(PH.delay(1100), () => {
        if (org.checkResult === 'error') set({ checking: false, checkErr: true, checked: false });
        else set({ checking: false, checked: true });
      });
    };
    const sI = show('identity');
    const e = {};
    e.orgName = sI && !trim(v.orgName) ? 'Enter the organisation name.' : '';
    e.web = !sI ? '' : fmt === 'empty' ? 'Enter a web address.' : (fmtOk && !checked && !checking && !checkErr ? 'Check availability to reserve this address.' : '');

    /* ---------- People ---------- */
    const fac = p.fac || ['Main facility'];
    const sP = show('people');
    const ppl = st.ppl;
    const setPpl = (o) => set({ ppl: Object.assign({}, ppl, o) });
    const mainContact = ppl.c.find((r) => r.id === ppl.pc) || ppl.c[0];
    const sendInv = (k, name) => () => {
      set({ [k]: 'sending' });
      PH.later(PH.delay(1000), () => { set({ [k]: 'sent' }); PH.toast('Invitation sent to ' + name + '.', 'success'); });
    };
    /* The primary administrator can borrow the primary contact's details, so nobody is typed in twice */
    const adminRows = ppl.a.map((r) => (ppl.same && r.id === ppl.pa ? Object.assign({}, r, { f: mainContact.f, m: mainContact.m, l: mainContact.l, email: mainContact.email, phone: mainContact.phone, locked: true }) : r));
    let peopleErrs = 0, peopleShown = 0;
    const pedit = st.pedit || {}, ptried = st.ptried || {};
    const omit = (o, id) => { const x = Object.assign({}, o); delete x[id]; return x; };
    const BLANK = { f: '', m: '', l: '', role: '', email: '', phone: '' };
    const tidy = (r) => { const d = digits(r.phone); return phoneOk(r.phone) ? Object.assign({}, r, { phone: '+91 ' + d.slice(0, 5) + ' ' + d.slice(5) }) : r; };
    const inRow = (id, sel) => Vue.nextTick(() => { const box = document.getElementById('row-' + id); const el = box && box.querySelector(sel); if (el) el.focus(); });
    const personRow = (list, r, i) => {
      const admin = list === 'a', what = admin ? 'administrator' : 'contact', prim = admin ? 'pa' : 'pc';
      const primary = r.id === ppl[prim], name = fullName(r), blank = isBlank(r);
      /* Only the starred row is required. Another row counts once something is typed in it. */
      const er = primary || !blank ? personErrors(r) : {};
      if (admin && !er.email && !blank && adminRows.some((x, j) => j < i && x.email && x.email.trim().toLowerCase() === r.email.trim().toLowerCase())) er.email = 'Already used for the other administrator.';
      const n = Object.keys(er).length, how = pedit[r.id];
      const loud = !!ptried[r.id] || (sP && how !== 'new');
      peopleErrs += n;
      if (loud) peopleShown += n;
      const put = (k, val) => {
        const o = { ppl: Object.assign({}, ppl, { [list]: ppl[list].map((x) => (x.id === r.id ? Object.assign({}, x, { [k]: val }) : x)) }) };
        /* Once someone types in a row it stays open until they save it */
        if (!how) o.pedit = Object.assign({}, pedit, { [r.id]: true });
        set(o);
      };
      const on = {};
      ['f', 'm', 'l', 'role', 'email', 'phone'].forEach((k) => { on[k] = (ev) => put(k, ev.target.value); });
      const inv = 'inv' + (i + 1);
      const saveRow = () => {
        if (n || blank) {
          set({ ptried: Object.assign({}, ptried, { [r.id]: true }), pedit: Object.assign({}, pedit, { [r.id]: how || true }) });
          inRow(r.id, blank ? 'input' : '[aria-invalid="true"]');
          return;
        }
        set({ ppl: Object.assign({}, ppl, { [list]: ppl[list].map((x) => (x.id === r.id ? tidy(x) : x)) }), pedit: omit(pedit, r.id), ptried: omit(ptried, r.id) });
        inRow(r.id, '[data-edit]');
      };
      /* Cancel puts back what was there: the old details, no row at all, or an empty administrator slot */
      const cancelRow = () => {
        const back = typeof how === 'object' ? how : null;
        const rows = back ? ppl[list].map((x) => (x.id === r.id ? back : x)) : admin ? ppl.a.map((x) => (x.id === r.id ? Object.assign({}, x, BLANK) : x)) : ppl.c.filter((x) => x.id !== r.id);
        set({ ppl: Object.assign({}, ppl, { [list]: rows }), pedit: omit(pedit, r.id), ptried: omit(ptried, r.id) });
        if (back) inRow(r.id, '[data-edit]');
      };
      const canCancel = typeof how === 'object' || how === 'new' || (how === true && !primary && !blank);
      const removeRow = () => {
        const before = { ppl, pedit, inv1: st.inv1, inv2: st.inv2 };
        const rows = admin ? ppl.a.map((x) => (x.id === r.id ? Object.assign({}, x, BLANK) : x)) : ppl.c.filter((x) => x.id !== r.id);
        set(Object.assign({ ppl: Object.assign({}, ppl, { [list]: rows }), pedit: omit(pedit, r.id) }, admin ? { [inv]: 'notsent' } : {}));
        PH.toast((name || 'The empty ' + what) + ' removed.', 'info', { label: 'Undo', run: () => set(before) });
      };
      return Object.assign({}, r, {
        on, primary, admin, name, label: name || (primary ? 'Primary ' : 'Other ') + what, ready: !blank && !n,
        /* fields while someone is being added or changed, a card once the details are complete, a button for an empty optional slot */
        view: st.ro ? (blank ? 'none' : 'card') : how || n || (blank && (primary || !admin)) ? 'form' : blank ? 'slot' : 'card',
        initials: (trim(r.f).charAt(0) + trim(r.l).charAt(0)).toUpperCase(), ro: !!st.ro,
        roles: admin ? ADMIN_ROLES : (r.role && CONTACT_ROLES.indexOf(r.role) < 0 ? [r.role].concat(CONTACT_ROLES) : CONTACT_ROLES),
        e: loud ? er : {}, badF: loud && !!er.name && !trim(r.f), badL: loud && !!er.name && !trim(r.l),
        star: () => { if (!primary) setPpl({ [prim]: r.id }); },
        starLabel: primary ? 'Primary ' + what : 'Make ' + (name || 'this person') + ' the primary ' + what,
        remove: !primary && !st.ro && !(how && canCancel) && (!admin || !blank) ? removeRow : null,
        showSave: !!how && (!blank || how === 'new'), saveLabel: typeof how === 'object' ? 'Save changes' : 'Save ' + what, saveRow, cancelRow: canCancel ? cancelRow : null,
        edit: () => { set({ pedit: Object.assign({}, pedit, { [r.id]: ppl[list].find((x) => x.id === r.id) }) }); inRow(r.id, r.locked ? 'select' : 'input'); },
        fill: () => { set({ pedit: Object.assign({}, pedit, { [r.id]: 'new' }) }); inRow(r.id, 'input'); },
        onEnter: (ev) => { if (ev.target.tagName === 'INPUT' && !blank) { ev.preventDefault(); saveRow(); } },
        tidyPhone: () => { if (phoneOk(r.phone)) put('phone', tidy(r).phone); },
        inv: st[inv] || 'notsent', send: sendInv(inv, name), same: !!r.locked,
        access: r.role === ADMIN_ROLES[1] ? fac.slice(0, 2).join(' and ') : 'all facilities'
      });
    };
    /* The first row of fields after a card (or at the top) carries the column labels */
    const headed = (rows) => rows.map((r, i) => Object.assign(r, { first: r.view === 'form' && (i === 0 || rows[i - 1].view !== 'form') }));
    const contacts = headed(ppl.c.map((r, i) => personRow('c', r, i)));
    const admins = headed(adminRows.map((r, i) => personRow('a', r, i)));
    const addContact = () => {
      const row = blankPerson();
      set({ ppl: Object.assign({}, ppl, { c: ppl.c.concat([row]) }), pedit: Object.assign({}, pedit, { [row.id]: 'new' }) });
      inRow(row.id, 'input');
    };

    /* ---------- Legal and tax ---------- */
    const entity = st.entity || 'pvt';
    const E = {
      pvt: ['cin', 'Corporate Identification Number (CIN)', '21 characters, from the certificate of incorporation.', 'e.g. U85110GJ2001PTC039876', 'Needed for a private limited company.', 'CIN'],
      pub: ['cin', 'Corporate Identification Number (CIN)', '21 characters, from the certificate of incorporation.', 'e.g. L85110GJ2001PLC039876', 'Needed for a public limited company.', 'CIN'],
      llp: ['llpin', 'LLP Identification Number (LLPIN)', '3 letters, a hyphen and 4 digits, e.g. AAB-1234.', 'e.g. AAB-1234', 'Needed for a limited liability partnership.', 'LLPIN'],
      trust: ['reg', 'Trust or society registration number', 'From the certificate issued by the state registrar.', 'e.g. E/12345/AHMEDABAD', 'Needed for a trust or society.', 'registration number'],
      firm: ['none', '', '', '', 'Partnership firms have no company number. The partnership deed is collected in KYC.', ''],
      sole: ['none', '', '', '', 'Sole proprietorships have no company number. Proof of ownership is collected in KYC.', '']
    }[entity];
    const showId = E[0] !== 'none';
    const idSpec = ID_PARTS[E[0]] || null;
    const idVals = !showId ? [] : (st.idp && st.idp[E[0]]) || (idSpec ? idSpec.map(() => '') : ['']);
    const idText = E[0] === 'llpin' ? (idVals[0] || idVals[1] ? idVals.join('-') : '') : idVals.join('');
    const idEmpty = showId && !idVals.some((x) => trim(x));
    const idGaps = idSpec ? idSpec.filter((x, i) => idVals[i].length < x.max) : [];
    const idOk = showId && !idEmpty && !idGaps.length;
    const idBad = showId && !idEmpty && !idOk;
    const putId = (vals) => set({ idp: Object.assign({}, st.idp, { [E[0]]: vals }) });
    const gst = st.gst || 'reg';

    /* PAN in three boxes: 5 letters, 4 digits, 1 letter */
    const pan = (v.panA || '') + (v.panB || '') + (v.panC || '');
    const panOk = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan);
    const focusEl = (id, end) => { const el = document.getElementById(id); if (el) { el.focus(); if (end && el.setSelectionRange) { const n = el.value.length; el.setSelectionRange(n, n); } else if (el.select) el.select(); } };
    const segMsg = (g, msg, ms) => { set({ segHint: msg ? { g, t: msg } : null }); clearTimeout(hintTimer); if (msg) hintTimer = setTimeout(() => set({ segHint: null }), ms || 2400); };
    const pasted = (ev) => ((ev.clipboardData || window.clipboardData).getData('text') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    /* One value typed across several boxes. parts: {id, max, bad, hint}. Typing past the end of a box moves on to the next one. */
    const splitField = (g, parts, vals, put) => parts.map((x, k) => ({
      input: (ev) => {
        const out = vals.slice();
        out[k] = '';
        let i = k, last = k, msg = '';
        for (const ch of ev.target.value.toUpperCase().replace(/\s/g, '')) {
          if (out[i].length >= parts[i].max) { if (i + 1 >= parts.length || vals[i + 1]) break; i++; }
          if (ch.replace(parts[i].bad, '')) { out[i] += ch; last = i; } else msg = parts[i].hint;
        }
        ev.target.value = out[k];
        put(out);
        segMsg(g, msg);
        if (last !== k) Vue.nextTick(() => focusEl(parts[last].id, true));
        else if (out[k].length === x.max && parts[k + 1] && ev.inputType !== 'deleteContentBackward') focusEl(parts[k + 1].id);
      },
      key: (ev) => { if (ev.key === 'Backspace' && !ev.target.value && k) { ev.preventDefault(); focusEl(parts[k - 1].id, true); } }
    }));
    /* Pasting a whole number into any box fills every box, whatever spaces, dashes or words come with it */
    const splitPaste = (g, parts, re, put) => (ev) => {
      const hit = pasted(ev).match(re);
      if (!hit) return;
      ev.preventDefault();
      let i = 0;
      put(parts.map((x) => hit[0].slice(i, (i += x.max))));
      segMsg(g, '');
      Vue.nextTick(() => focusEl(parts[parts.length - 1].id, true));
    };
    const PAN_PARTS = [
      { id: 'f-panA', max: 5, bad: AZ, hint: 'Only letters go in the first box.' },
      { id: 'f-panB', max: 4, bad: NUM, hint: 'Only digits go in the middle box.' },
      { id: 'f-panC', max: 1, bad: AZ, hint: 'The last character is a letter.' }
    ];
    const putPan = (a) => set({ v: Object.assign({}, v, { panA: a[0], panB: a[1], panC: a[2] }) });
    const panSegs = splitField('pan', PAN_PARTS, [v.panA || '', v.panB || '', v.panC || ''], putPan);
    const seg = { panA: panSegs[0], panB: panSegs[1], panC: panSegs[2] };
    const panPaste = splitPaste('pan', PAN_PARTS, /[A-Z]{5}[0-9]{4}[A-Z]/, putPan);
    const idParts = (idSpec || []).map((x, i) => Object.assign({}, x, { id: 'f-id' + i }));
    const idSegs = splitField('id', idParts, idVals, putId);
    const idPaste = idSpec ? splitPaste('id', idParts, E[0] === 'cin' ? /[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}/ : /[A-Z]{3}[0-9]{4}/, putId) : null;

    /* GSTIN in parts: state code, PAN (from above), entity number, Z, check character */
    const addrCode = codeFor(v.state);
    const gCode = v.gstState || addrCode;
    const gAuto = !v.gstState && !!addrCode;
    const gEnt = v.gstEnt || '', gChk = v.gstChk || '';
    const gStateName = STATE_BY_CODE[gCode] || '';
    const gMismatch = !!gCode && !!addrCode && gCode !== addrCode;
    const gEntOk = /^[1-9A-Z]$/.test(gEnt), gChkOk = /^[0-9A-Z]$/.test(gChk);
    const gstOk = !!gCode && !gMismatch && panOk && gEntOk && gChkOk;
    const gstin = (gCode || '__') + (panOk ? pan : '__________') + (gEnt || '_') + 'Z' + (gChk || '_');
    const oneChar = (k, re, nextId) => (ev) => {
      const clean = ev.target.value.toUpperCase().replace(re, '').slice(-1);
      ev.target.value = clean;
      set({ v: Object.assign({}, v, { [k]: clean }) });
      if (clean && nextId) focusEl(nextId);
    };

    /* A whole GSTIN pasted into any of its boxes fills the state, entity number and check character, and the PAN above if it's empty */
    const gstPaste = (ev) => {
      const hit = pasted(ev).match(/([0-9]{2})([A-Z]{5}[0-9]{4}[A-Z])([1-9A-Z])Z([0-9A-Z])/);
      if (!hit || !STATE_BY_CODE[hit[1]]) return;
      ev.preventDefault();
      if (panOk && hit[2] !== pan) { segMsg('gst', 'That GSTIN belongs to PAN ' + hit[2] + ', not ' + pan + '. Check which one is right.', 8000); return; }
      set({ v: Object.assign({}, v, { gstState: hit[1] === addrCode ? '' : hit[1], panA: hit[2].slice(0, 5), panB: hit[2].slice(5, 9), panC: hit[2].slice(9), gstEnt: hit[3], gstChk: hit[4] }) });
      segMsg('gst', '');
      Vue.nextTick(() => focusEl('f-gstChk', true));
    };

    const sL = show('legal');
    e.legalName = sL && !trim(v.legalName) ? 'Enter the registered legal name.' : '';
    e.addr1 = sL && !trim(v.addr1) ? 'Enter the building, street and area.' : '';
    e.pin = sL && !/^[0-9]{6}$/.test(v.pin || '') ? (v.pin ? 'Enter all 6 digits.' : 'Enter the PIN code.') : '';
    e.city = sL && !trim(v.city) ? 'Enter the city.' : '';
    e.state = sL && !trim(v.state) ? 'Enter the state.' : '';
    e.pan = sL && !panOk ? (pan ? 'Enter the full PAN: 5 letters, 4 digits, then 1 letter.' : 'Enter the PAN.') : '';
    const segBad = { panA: sL && (v.panA || '').length < 5, panB: sL && (v.panB || '').length < 4, panC: sL && (v.panC || '').length < 1 };
    e.gstState = gst !== 'reg' ? '' : gMismatch ? 'This code is for ' + gStateName + ', but the registered address is in ' + v.state + '. Use the GSTIN registered in ' + v.state + '.' : (sL && !gCode ? 'Choose the state on the GST certificate.' : '');
    e.gstEnt = gst === 'reg' && sL && !gEntOk ? 'Enter the entity number. It’s usually 1.' : '';
    e.gstChk = gst === 'reg' && sL && !gChkOk ? 'Enter the last character of the GSTIN.' : '';
    const gapNames = idGaps.map((x) => x.name);
    e.idno = !showId || !sL || idOk ? '' : idEmpty ? 'Enter the ' + E[5] + '. ' + E[2] : 'The ' + E[5] + ' isn’t complete. Check ' + (gapNames.length > 1 ? gapNames.slice(0, -1).join(', ') + ' and ' + gapNames[gapNames.length - 1] : gapNames[0]) + '.';
    const idBoxes = idParts.map((x, i) => Object.assign({}, x, { val: idVals[i], bad: sL && idVals[i].length < x.max, on: idSegs[i], num: x.bad === NUM, aria: E[5] + ', ' + x.name }));

    /* ---------- Registration and accreditation ---------- */
    const sR = show('registration');
    const acc = st.acc || [];
    const certs = st.certs || {};
    const noAcc = acc[0] === 'None';
    const held = ACC_TYPES.filter((x) => acc.indexOf(x) > -1);
    const draft = certs.draft || {};
    let regErrs = 0, regShown = 0;
    const need = (bad, msg) => { if (!bad) return ''; regErrs++; if (!sR || st.regQuiet) return ''; regShown++; return msg; };
    /* Typing keeps the fields open until they are saved */
    const setReg = (o) => set(Object.assign(st.regForm ? {} : { regForm: true }, o));
    e.ce = need(!trim(st.ce), 'Enter the registration number.');
    e.acc = need(!noAcc && !held.length && !!(trim(draft.no) || draft.until), 'Choose NABH or JCI for this certificate.');
    /* One line per certificate held. Before a type is chosen, a single line is ready to type into. */
    const certRows = (held.length ? held : ['draft']).map((k) => {
      const c = certs[k] || {}, real = k !== 'draft', x = PH.expiry(c.until);
      const put = (o) => setReg({ certs: Object.assign({}, certs, { [k]: Object.assign({ no: '', until: '' }, c, o) }) });
      return {
        k, id: 'f-cert-' + k, off: noAcc, no: noAcc ? '' : c.no || '', until: noAcc ? '' : c.until || '',
        noLabel: held.length > 1 ? k + ' certificate number' : 'Certificate number', untilLabel: held.length > 1 ? k + ' valid until' : 'Valid until',
        noPh: noAcc ? 'Not needed' : k === 'JCI' ? 'JCI-2021-0884' : 'NABH H-2019-0457', untilPh: noAcc ? 'Not needed' : 'Pick a date',
        eNo: need(real && !trim(c.no), 'Enter the certificate number.'), eUntil: need(real && !c.until, 'Pick the expiry date.'),
        note: noAcc ? '' : x.t, noteColor: x.k === 'expired' ? '#B42318' : '#8A5A00',
        onNo: (ev) => put({ no: ev.target.value }), onUntil: (s) => put({ until: s })
      };
    });
    const accOpts = ['None'].concat(ACC_TYPES).map((x) => ({
      v: x, on: acc.indexOf(x) > -1,
      pick: () => {
        const had = acc.indexOf(x) > -1;
        if (x === 'None') { setReg({ acc: had ? [] : ['None'] }); return; }
        const next = { acc: had ? held.filter((y) => y !== x) : held.concat([x]) };
        /* Details typed before choosing a type belong to the first one chosen */
        if (!had && !held.length && (draft.no || draft.until) && !certs[x]) next.certs = Object.assign({}, certs, { [x]: draft, draft: null });
        setReg(next);
      }
    }));

    /* Cards once the details are saved: the registration, then one for each accreditation held */
    const regOpen = !st.ro && (!!st.regForm || regErrs > 0);
    const focusReg = (id) => Vue.nextTick(() => focusEl(id, true));
    const openReg = (id, more) => { set(Object.assign({ regForm: true, regQuiet: true, regSnap: { ce: st.ce, acc, certs } }, more || {})); focusReg(id); };
    const saveReg = () => {
      if (regErrs) {
        set({ tried: Object.assign({}, st.tried, { registration: true }), regQuiet: false, regForm: true });
        Vue.nextTick(() => { const el = document.querySelector('#registration [aria-invalid="true"]'); if (el) el.focus(); });
        return;
      }
      set({ regForm: false, regQuiet: false, regSnap: null });
      Vue.nextTick(() => { const el = document.querySelector('#registration [data-edit]'); if (el) el.focus(); });
    };
    const ABOUT = { NABH: 'India’s national accreditation', JCI: 'Joint Commission International' };
    const regCards = [{ k: 'ce', title: 'CE registration', sub: 'Clinical Establishments Act', rows: [{ l: 'Registration number', t: st.ce, mono: true }], edit: () => openReg('f-ce'), remove: null }]
      .concat(held.map((k) => {
        const c = certs[k] || {}, x = PH.expiry(c.until);
        return {
          k, title: k, sub: ABOUT[k],
          rows: [{ l: 'Certificate number', t: c.no, mono: true }, { l: 'Valid until', t: c.until ? PH.fmtDay(c.until) : '', note: x.t, color: x.k === 'expired' ? '#B42318' : '#8A5A00' }],
          edit: () => openReg('f-cert-' + k),
          remove: () => { const before = { acc, certs }; set({ acc: held.filter((y) => y !== k), certs: omit(certs, k) }); PH.toast(k + ' accreditation removed.', 'info', { label: 'Undo', run: () => set(before) }); }
        };
      }));
    const missing = ACC_TYPES.filter((x) => held.indexOf(x) < 0);
    const regAdd = st.ro || !missing.length ? null : {
      label: held.length ? 'Add ' + missing[0] + ' accreditation' : noAcc ? 'No accreditation' : 'Add an accreditation', note: held.length ? 'Optional' : noAcc ? 'Add NABH or JCI if that changes' : 'NABH or JCI, if the provider holds one',
      go: () => (held.length ? openReg('f-cert-' + missing[0], { acc: ACC_TYPES.slice() }) : openReg('acc-NABH', { acc: [] }))
    };

    /* ---------- Brand ---------- */
    const customHex = isHex(st.custom) ? st.custom.toUpperCase() : '';
    const presets = PRESETS.map((b) => Object.assign({}, b, { r: PH.contrast(b.hex) }));
    const curBase = st.brand === 'custom' && customHex ? { id: 'custom', name: 'Custom ' + customHex, hex: customHex } : (presets.find((b) => b.id === st.brand) || presets[0]);
    const curR = PH.contrast(curBase.hex);
    const cur = Object.assign({}, curBase, { pass: curR >= 4.5, ratio: fmtRatio(curR) });
    const swatches = presets.map((b) => ({
      id: b.id, name: b.name, hex: b.hex, sel: b.id === cur.id, ratio: fmtRatio(b.r), verdict: b.r >= 4.5 ? 'AA' : 'Fails', rc: b.r >= 4.5 ? '#5A6080' : '#B42318',
      pick: () => set({ brand: b.id, hexDraft: null })
    }));
    const customR = customHex ? PH.contrast(customHex) : 0;
    const fixHex = cur.pass ? '' : darker(cur.hex);
    const custom = {
      has: !!customHex, sel: cur.id === 'custom', hex: customHex || cur.hex,
      ratio: customHex ? fmtRatio(customR) : '', verdict: customR >= 4.5 ? 'AA' : 'Fails', rc: customR >= 4.5 ? '#5A6080' : '#B42318',
      text: st.hexDraft != null ? st.hexDraft : (customHex || cur.hex),
      hexBad: st.hexDraft != null && st.hexDraft !== '' && !isHex(st.hexDraft.charAt(0) === '#' ? st.hexDraft : '#' + st.hexDraft),
      onPick: (ev) => set({ brand: 'custom', custom: ev.target.value.toUpperCase(), hexDraft: null }),
      onHex: (ev) => {
        const raw = ev.target.value.trim();
        const hex = (raw.charAt(0) === '#' ? raw : '#' + raw).toUpperCase();
        if (isHex(hex)) set({ brand: 'custom', custom: hex, hexDraft: raw });
        else set({ hexDraft: raw });
      },
      onHexBlur: () => set({ hexDraft: null }),
      fix: fixHex, fixRatio: fixHex ? fmtRatio(PH.contrast(fixHex)) : '',
      useFix: () => set({ brand: 'custom', custom: fixHex, hexDraft: null })
    };
    e.brand = cur.pass ? '' : 'White text on this colour is only ' + cur.ratio + '. It needs at least 4.5:1.';

    /* ---------- Section validity, status and the accordion ---------- */
    const valid = {
      identity: !!trim(v.orgName) && showAvail,
      people: !peopleErrs,
      legal: !!trim(v.legalName) && !!trim(v.addr1) && /^[0-9]{6}$/.test(v.pin || '') && !!trim(v.city) && !!trim(v.state) && panOk && (gst !== 'reg' || gstOk) && (!showId || idOk),
      registration: !regErrs,
      brand: cur.pass
    };
    const errCount = {
      identity: [!trim(v.orgName), !showAvail].filter(Boolean).length,
      people: peopleErrs,
      legal: [!trim(v.legalName), !trim(v.addr1), !/^[0-9]{6}$/.test(v.pin || ''), !trim(v.city), !trim(v.state), !panOk, gst === 'reg' && (!gCode || gMismatch), gst === 'reg' && !gEntOk, gst === 'reg' && !gChkOk, showId && !idOk].filter(Boolean).length,
      registration: regErrs,
      brand: cur.pass ? 0 : 1
    };
    const done = {};
    ORDER.forEach((k) => { done[k] = !!conf[k] && valid[k]; });
    const skipped = st.skipped || {};
    const pending = (k, d) => (k === 'brand' ? !conf.brand && !skipped.brand : !(d || done)[k]);
    const nextAfter = (k, d) => {
      const i = ORDER.indexOf(k);
      return ORDER.slice(i + 1).concat(ORDER.slice(0, i)).find((x) => pending(x, d)) || null;
    };
    const finish = (d) => {
      const req = REQUIRED.find((x) => !d[x]);
      if (req) {
        set({ tried: Object.assign({}, st.tried, { [req]: true }) });
        PH.toast('Almost there. Finish ' + NAMES[req] + ' to continue.', 'warn');
        PH.scrollToSection(req, true);
        return;
      }
      set({ open: null, shut: {} });
      org.ready = true;
      setTimeout(() => { org.ready = false; }, 2600);
      PH.toast('All sections are done. Continue to Facilities when you’re ready.', 'success');
    };
    const saveSection = (k) => () => {
      if (!valid[k]) {
        const tries = Object.assign({}, st.tries);
        tries[k] = (tries[k] || 0) + 1;
        const loudRows = {};
        if (k === 'people') ppl.c.concat(ppl.a).forEach((r) => { loudRows[r.id] = true; });
        set(Object.assign({ tried: Object.assign({}, st.tried, { [k]: true }), tries }, k === 'people' ? { ptried: loudRows } : k === 'registration' ? { regQuiet: false } : {}));
        Vue.nextTick(() => {
          const el = document.querySelector('#' + k + ' [aria-invalid="true"], #' + k + ' .ferr');
          if (!el) return;
          el.scrollIntoView({ behavior: smooth(), block: 'center' });
          if (/^(INPUT|SELECT|BUTTON)$/.test(el.tagName)) el.focus({ preventScroll: true });
        });
        return;
      }
      const d = Object.assign({}, done, { [k]: true });
      set(Object.assign({ confirmed: Object.assign({}, conf, { [k]: true }) },
        k === 'people' ? { pedit: {}, ptried: {}, ppl: Object.assign({}, ppl, { c: ppl.c.filter((r) => r.id === ppl.pc || !isBlank(r)).map(tidy), a: ppl.a.map(tidy) }) }
          : k === 'registration' ? { regForm: false, regQuiet: false, regSnap: null } : {}));
      const nk = nextAfter(k, d);
      /* From the last section, going back up to an unfinished one: flash it so the jump is clear */
      if (nk) PH.scrollToSection(nk, k === LAST);
      else finish(d);
    };
    const skipBrand = () => {
      set({ skipped: Object.assign({}, skipped, { brand: true }) });
      const d = Object.assign({}, done);
      const nk = REQUIRED.find((x) => !d[x]);
      if (nk) PH.scrollToSection(nk);
      else finish(d);
    };
    const status = (k) => {
      if (done[k]) return { t: 'Complete', cls: 'pl-ok' };
      if (k === 'brand') return cur.pass ? { t: 'Optional', cls: 'pl-grey' } : { t: 'Needs fixing', cls: 'pl-bad' };
      if (show(k) && !valid[k] && (k === 'people' ? peopleShown : k === 'registration' ? regShown : 1)) return { t: 'Needs fixing', cls: 'pl-bad' };
      return { t: errCount[k] ? errCount[k] + ' to fill' : 'Ready to save', cls: 'pl-fill' };
    };
    const SUM = {
      identity: title + ' · ' + loginHost,
      people: fullName(mainContact) + ' · ' + plural(ppl.c.filter((r) => !isBlank(r)).length, 'contact') + ' · ' + plural(adminRows.filter((r) => !isBlank(r)).length, 'administrator'),
      legal: ENTITY_LABEL[entity] + ' · PAN ' + pan + (gst === 'reg' ? ' · GSTIN ' + gstin : gst === 'none' ? ' · Not registered for GST' : ' · GST applied for'),
      registration: 'Registration ' + st.ce + ' · ' + (held.length ? held.join(' and ') : 'No accreditation'),
      brand: cur.name + ' · ' + v.tz.split(' ')[0] + ' · ' + v.cur.split(' ')[0] + ' · ' + v.lang
    };
    const sec = {};
    const stillToFill = REQUIRED.filter((x) => !done[x]);
    ORDER.forEach((k) => {
      const nk = nextAfter(k);
      const n = k === 'brand' ? errCount.brand : k === 'people' ? peopleShown : k === 'registration' ? regShown : (show(k) ? errCount[k] : 0);
      /* Only a section with another one after it says "continue". The last section, or one where everything else
         is done, just saves: moving on to Facilities is the job of the bar at the bottom. */
      const goesOn = k !== LAST && !!nk;
      const skip = k === 'brand' && pending('brand') ? skipBrand : null;
      const hint = goesOn ? 'Saves this section and opens ' + NAMES[nk] + '.'
        : k !== LAST ? 'Every other section is complete.'
          : stillToFill.length === 1 ? 'Still to fill: ' + NAMES[stillToFill[0]] + '.'
            : stillToFill.length ? stillToFill.length + ' required sections still to fill.' : 'This is the last section.';
      const foot = (skip ? 'If you skip this, PositiveHealth defaults are used: Clinical Blue, Asia/Kolkata, INR and English. You can change them before go-live. ' : '') + hint;
      sec[k] = {
        id: k, open: isOpen(k), done: done[k], status: status(k),
        toggle: () => (st.open === 'all' ? set({ shut: Object.assign({}, st.shut, { [k]: !(st.shut || {})[k] }) }) : set({ open: st.open === k ? null : k })),
        showSum: !isOpen(k) && done[k], summary: SUM[k],
        cta: goesOn ? 'Save and continue' : 'Save', arrow: goesOn,
        hint: foot,
        errCount: n,
        errText: k === 'brand' ? 'Pick a colour that passes contrast, or skip for now.' : n === 1 ? '1 thing to fix before you continue' : n + ' things to fix before you continue',
        tryN: (st.tries || {})[k] || 0,
        save: saveSection(k),
        skip
      };
    });

    /* ---------- Progress and the stepper ---------- */
    const doneCount = REQUIRED.filter((k) => done[k]).length;
    const left = 4 - doneCount;
    const readOnly = !!st.ro;
    const steps = STEP_NAMES.map((name, i) => ({
      name, n: i + 1, current: i === 0,
      go: i === 0 ? () => window.scrollTo({ top: 0, behavior: smooth() }) : () => PH.soon('The ' + name + ' step')
    }));

    return {
      p, title, v, h, e, pinMsg,
      addr, onAddr: (ev) => set({ addr: ev.target.value.toLowerCase(), checked: false, checkErr: false }),
      checkAddr, checking, cantCheck: !fmtOk || checked || checking,
      fmtEmpty: fmt === 'empty', fmtBad: !fmtOk && fmt !== 'empty', fmtMsg: MSG[fmt] || '', fmtOk,
      showAvail, showTaken, showUnchecked: fmtOk && !checked && !checking && !checkErr && !e.web, showChecking: checking, showCheckErr: fmtOk && checkErr && !checking,
      webBad: (!fmtOk && fmt !== 'empty') || showTaken || (checkErr && !checking) || !!e.web,
      sugg: suggest(v.orgName, p).map((x) => ({ s: x, pick: () => set({ addr: x, checked: false, checkErr: false }) })),
      loginHost,
      contacts, admins, addContact, sameAsContact: ppl.same, onSame: (ev) => setPpl({ same: ev.target.checked }),
      entity, onEntity: (ev) => set({ entity: ev.target.value }),
      showId, noId: !showId, idLabel: E[1], idHint: E[2], idPh: E[3], idNeed: E[4],
      idEmpty, idOk, idText, idBoxes, idPaste, idOne: idSpec ? '' : idVals[0], onIdOne: (ev) => putId([ev.target.value.toUpperCase()]), idShort: E[5],
      idTip: E[4] + (E[2] ? ' ' + E[2] : '') + (idSpec ? ' Paste the full ' + E[5] + ' into any box to fill them all.' : ''), idPartsTip: idSpec ? idSpec.map((x) => [x.cap, x.d]) : null,
      idFull: idSpec ? 'Type or paste the full ' + E[5] + '. Pasting fills every box.' : '',
      seg, segBad, segHint: st.segHint || {}, pan, panOk, panPaste, gstPaste,
      gstReg: gst === 'reg', gstNone: gst === 'none', gstPending: gst === 'pending',
      setGstReg: () => set({ gst: 'reg' }), setGstNone: () => set({ gst: 'none' }), setGstPending: () => set({ gst: 'pending' }),
      gstStates: PH.GST_STATES, gCode, gAuto, gStateName, gEnt, gChk, gstin, gstOk,
      onGstState: (ev) => set({ v: Object.assign({}, v, { gstState: ev.target.value }) }),
      onGstEnt: oneChar('gstEnt', /[^0-9A-Z]/g, 'f-gstChk'), onGstChk: oneChar('gstChk', /[^0-9A-Z]/g, null),
      ce: st.ce, onCe: (ev) => setReg({ ce: ev.target.value.toUpperCase() }), accOpts, certRows,
      regOpen, regCards, regAdd, saveReg, cancelReg: st.regSnap ? () => set(Object.assign({ regForm: false, regQuiet: false, regSnap: null }, st.regSnap)) : null,
      regSave: st.regForm && (!!trim(st.ce) || !!acc.length || !!trim(draft.no) || !!draft.until), regEnter: (ev) => { if (ev.target.tagName === 'INPUT') { ev.preventDefault(); saveReg(); } },
      contactForm: contacts.some((r) => r.view === 'form'),
      sec,
      swatches, custom, brandHex: cur.hex, brandName: cur.name, brandRatio: cur.ratio, brandPass: cur.pass, brandFail: !cur.pass,
      brandTint: tint(cur.hex, 0.88), brandSoft: tint(cur.hex, 0.94),
      resetBrand: () => set({ brand: 'blue', hexDraft: null }),
      logo: st.logo, logoName: st.logoName,
      onLogo: (ev) => {
        const f = ev.target.files && ev.target.files[0];
        if (!f) return;
        if (f.size > 2 * 1024 * 1024) { PH.toast('That file is over 2 MB. Choose a smaller logo.', 'error'); return; }
        const r = new FileReader();
        r.onload = () => set({ logo: r.result, logoName: f.name });
        r.readAsDataURL(f);
      },
      leftText: left === 0 ? 'All required sections complete' : left + (left === 1 ? ' section' : ' sections') + ' left to fill',
      steps,
      readOnly, flash: org.flash, ready: org.ready,
      save: org.save, savedAt: org.savedAt,
      canContinue: left === 0 && cur.pass,
      cont: () => {
        const todo = REQUIRED.find((k) => !done[k]);
        if (todo) {
          set({ tried: Object.assign({}, st.tried, { [todo]: true }) });
          PH.toast('Finish ' + NAMES[todo] + ' to continue.', 'warn');
          PH.scrollToSection(todo, true);
          return;
        }
        if (!cur.pass) {
          PH.toast('Pick a brand colour that passes contrast, or reset it, to continue.', 'warn');
          PH.scrollToSection('brand', true);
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

  /* Section header: number (or a tick when complete), title, a summary once complete, status and chevron */
  PH.SecHead = {
    props: { s: Object, n: Number, title: String, desc: String, hid: String },
    components: { InfoTip: PH.InfoTip },
    template: `<div class="sec-h" @click="s.toggle">
<div class="sec-hx">
<span class="sec-n" :class="{ok: s.done}"><svg v-if="s.done" class="ic draw" viewBox="0 0 24 24" aria-hidden="true" style="width:15px;height:15px;stroke-width:2.8"><path d="M5 12l5 5 9-10" /></svg><template v-else>{{ n }}</template></span>
<h2 :id="hid" class="sec-t"><button type="button" class="sec-btn" :aria-expanded="s.open ? 'true' : 'false'" :aria-controls="'b-' + s.id">{{ title }}</button></h2>
<info-tip :about="title" :text="desc + '.'"></info-tip>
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
<info-tip about="saving this section" :text="s.hint"></info-tip>
<button v-if="s.skip" type="button" class="b2" @click="s.skip">Skip for now</button>
<button type="button" class="b1" :class="{shake: s.tryN && s.errCount}" :key="'b' + s.tryN" @click="s.save">{{ s.cta }}<svg v-if="s.arrow" class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
</div>
</div>`
  };

  PH.OrgScreen = {
    name: 'OrgScreen',
    components: { SecHead: PH.SecHead, SecFoot: PH.SecFoot, PersonRow: PH.PersonRow, PersonCard: PH.PersonCard, CopyBtn: PH.CopyBtn, InfoTip: PH.InfoTip, DateField: PH.DateField },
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
