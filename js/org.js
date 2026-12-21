/* Organisation step: values for the template (V.*), section accordion and validation. */
(function () {
  const OK = 'M8 12l3 3 5-6', BAD = 'M9 9l6 6M15 9l-6 6', WARN = 'M12 7v6M12 16.5h.01', INFO = 'M12 7v5l3 2';
  const C = { ok: '#12704B', warn: '#8A5A00', bad: '#B42318', info: '#4A5070' };
  const ICON = { ok: OK, warn: WARN, bad: BAD, info: INFO };
  const STEP_NAMES = ['Organisation', 'Facilities', 'Modules', 'Plan and billing', 'KYC', 'Final review'];
  const ORDER = ['identity', 'people', 'legal', 'registration', 'brand'];
  const LAST = ORDER[ORDER.length - 1];
  const REQUIRED = ['identity', 'people', 'legal', 'registration'];
  const NAMES = { identity: 'Identity', people: 'People', legal: 'Legal and tax', registration: 'Registration and accreditation', brand: 'Brand and region' };
  const SAVE_KEYS = ['v', 'addr', 'entity', 'gst', 'brand', 'custom', 'logo', 'nC', 'nA', 'regs', 'accs', 'confirmed'];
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
      gstState: '', gstEnt: g.charAt(12), gstChk: g.charAt(14), arn: '', idno: ''
    }, REGION);
  };

  /* Scenario presets */
  PH.ORG_SCENARIOS = [
    { id: 'progress', label: 'In progress', hint: 'Three sections done. Legal and tax is open: the company number is missing.' },
    { id: 'fresh', label: 'Just started', hint: 'Nothing filled in yet. Identity is open, and every section shows its empty state.' },
    { id: 'filled', label: 'All fields correct', hint: 'Every field filled in and valid. All sections are open so you can check each value.' },
    { id: 'complete', label: 'All sections complete', hint: 'Every section saved and collapsed to a summary. Continue goes to the next step.' },
    { id: 'errors', label: 'Validation errors', hint: 'Taken web address, incomplete PAN, wrong GST state, bad CIN, weak brand colour.' },
    { id: 'readonly', label: 'Submitted (read-only)', hint: 'Locked after submission, with an option to reopen.' }
  ];
  /* A new provider has no details until someone types them, so filled-in scenarios borrow its sample values */
  PH.orgSource = (p, filled) => (p && p.isNew && filled && p.sample ? Object.assign({}, p, p.sample) : p);
  PH.orgPreset = function (name, prov) {
    const filled = name !== 'fresh';
    const p = PH.orgSource(prov, filled);
    const all = { identity: true, people: true, legal: true, registration: true, brand: true };
    const s = {
      base: PH.orgBase(p, !filled), filled, v: {}, addr: p.slug, checked: true, checking: false, checkErr: false,
      entity: p.entity || 'pvt', gst: 'reg', brand: 'blue', custom: '', hexDraft: null,
      inv1: 'notsent', inv2: 'expired', nC: 2, nA: 2, regs: true, accs: true, jci: 'due',
      open: null, shut: {}, confirmed: {}, tried: {}, tries: {}, skipped: {},
      ro: false, pinNote: 'filled', copied: false, logo: null, logoName: '', segHint: ''
    };
    if (name === 'progress') Object.assign(s, { confirmed: { identity: true, people: true, registration: true }, open: 'legal' });
    if (name === 'fresh') Object.assign(s, { addr: '', checked: false, nC: 0, nA: 0, regs: false, accs: false, inv2: 'notsent', pinNote: 'typing', open: 'identity' });
    /* Every field valid: the CIN is filled in, invitations accepted, the JCI certificate current, and every section open to review */
    if (name === 'filled') Object.assign(s, { v: { idno: p.cin }, inv1: 'accepted', inv2: 'accepted', jci: 'valid', confirmed: Object.assign({}, all), open: 'all' });
    if (name === 'complete' || name === 'readonly') Object.assign(s, { v: { idno: p.cin }, inv1: 'sent', inv2: 'accepted', confirmed: Object.assign({}, all) });
    if (name === 'readonly') s.ro = true;
    if (name === 'errors') {
      const wrong = codeFor(p.state) === '27' ? '24' : '27';
      Object.assign(s, {
        addr: 'kdhospitals', brand: 'custom', custom: '#E9A23B',
        v: { panC: '', gstState: wrong, idno: 'U85110GJ2001' },
        confirmed: { people: true, registration: true }, tried: { identity: true, legal: true }, open: 'identity'
      });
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
    const UP = { idno: 1, arn: 1 };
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
    const fac1 = fac[0], fac12 = fac.slice(0, 2).join(', ');
    const mail = (n) => n.toLowerCase().replace(/^dr\s+/, '').replace(/[^a-z ]/g, '').split(' ').join('.') + '@' + p.domain;
    const nC = Math.min(st.nC || 0, p.ppl.c.length), nA = Math.min(st.nA || 0, p.ppl.a.length);
    const contacts = p.ppl.c.slice(0, nC).map((c, i) => ({ name: c[0], ini: PH.initials(c[0]), title: c[1], phone: c[2], email: mail(c[0]), primary: i === 0, role: i === 0 ? 'Primary contact' : 'Billing contact' }));
    const sendInv = (k, name) => () => {
      set({ [k]: 'sending' });
      PH.later(PH.delay(1000), () => { set({ [k]: 'sent' }); PH.toast('Invitation sent to ' + name + '.', 'success'); });
    };
    const admins = p.ppl.a.slice(0, nA).map((a, i) => {
      const k = 'inv' + (i + 1);
      return { name: a[0], ini: PH.initials(a[0]), title: a[1], email: mail(a[0]), primary: i === 0, access: i === 0 ? 'Organisation administrator' : 'Facility administrator', fac: i === 0 ? 'All facilities' : fac12, inv: st[k] || 'notsent', send: sendInv(k, a[0]) };
    });
    const sP = show('people');
    e.contacts = sP && !contacts.length ? 'Add at least one contact. The first one is the primary contact.' : '';
    e.admins = sP && !admins.length ? 'Add at least one organisation administrator.' : '';
    const addContact = () => {
      if (nC >= p.ppl.c.length) { PH.soon('Adding more contacts'); return; }
      set({ nC: nC + 1 });
      PH.toast('Added ' + p.ppl.c[nC][0] + ' as a sample contact. The add-contact form isn’t part of this prototype.', 'info');
    };
    const addAdmin = () => {
      if (nA >= p.ppl.a.length) { PH.soon('Adding more administrators'); return; }
      set({ nA: nA + 1 });
      PH.toast('Added ' + p.ppl.a[nA][0] + ' as a sample administrator. The form isn’t part of this prototype.', 'info');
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
    const idRe = E[0] === 'cin' ? /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/ : E[0] === 'llpin' ? /^[A-Z]{3}-[0-9]{4}$/ : /.+/;
    const idEmpty = showId && !v.idno;
    const idBad = showId && !!v.idno && !idRe.test(v.idno);
    const idOk = showId && !!v.idno && idRe.test(v.idno);
    const gst = st.gst || 'reg';

    /* PAN in three boxes: 5 letters, 4 digits, 1 letter */
    const pan = (v.panA || '') + (v.panB || '') + (v.panC || '');
    const panOk = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan);
    const SEG = { panA: [5, /[^A-Z]/g, 'panB', 'Only letters go in the first box.'], panB: [4, /[^0-9]/g, 'panC', 'Only digits go in the middle box.'], panC: [1, /[^A-Z]/g, null, 'The last character is a letter.'] };
    const PREV = { panB: 'panA', panC: 'panB' };
    const focusEl = (id, end) => { const el = document.getElementById(id); if (el) { el.focus(); if (end) { const n = el.value.length; el.setSelectionRange(n, n); } else el.select(); } };
    const SEG_ORDER = ['panA', 'panB', 'panC'];
    const seg = {};
    Object.keys(SEG).forEach((k) => {
      const [max, bad, nextK, hint] = SEG[k];
      seg[k] = {
        /* Keep what fits in this box; characters typed past the end flow on into the next boxes */
        input: (ev) => {
          const raw = ev.target.value.toUpperCase().replace(/\s/g, '');
          const vals = { panA: v.panA || '', panB: v.panB || '', panC: v.panC || '' };
          vals[k] = '';
          let i = SEG_ORDER.indexOf(k), last = k, msg = '';
          for (const ch of raw) {
            while (i < SEG_ORDER.length && vals[SEG_ORDER[i]].length >= SEG[SEG_ORDER[i]][0]) i++;
            if (i >= SEG_ORDER.length) break;
            const kk = SEG_ORDER[i];
            if (ch.replace(SEG[kk][1], '')) { vals[kk] += ch; last = kk; }
            else msg = SEG[kk][3];
          }
          ev.target.value = vals[k];
          set({ v: Object.assign({}, v, vals), segHint: msg });
          clearTimeout(hintTimer);
          if (msg) hintTimer = setTimeout(() => set({ segHint: '' }), 2400);
          if (last !== k) Vue.nextTick(() => focusEl('f-' + last, true));
          else if (vals[k].length === max && nextK) focusEl('f-' + nextK);
        },
        key: (ev) => { if (ev.key === 'Backspace' && !ev.target.value && PREV[k]) { ev.preventDefault(); focusEl('f-' + PREV[k], true); } },
        paste: (ev) => {
          const t = ((ev.clipboardData || window.clipboardData).getData('text') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
          if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(t)) return;
          ev.preventDefault();
          set({ v: Object.assign({}, v, { panA: t.slice(0, 5), panB: t.slice(5, 9), panC: t.slice(9) }), segHint: '' });
          Vue.nextTick(() => focusEl('f-panC', true));
        }
      };
    });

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
    e.idno = showId && sL && idEmpty ? 'Enter the ' + E[5] + '. ' + E[2] : '';

    /* ---------- Registration and accreditation ---------- */
    const hasRegs = st.regs !== false, hasAccs = st.accs !== false;
    const jci = st.jci || 'due';
    const JCI = { valid: ['15 Feb 2028', '', ''], due: ['15 Feb 2027', 'Renewal due in 75 days', '#8A5A00'], expired: ['15 Nov 2026', 'Expired 17 days ago', '#B42318'] }[jci];
    const coverage = fac.map((f, i) => ({
      name: f,
      badges: i === 0 ? [{ t: 'NABH', cls: 'pl-ok' }, jci === 'expired' ? { t: 'JCI expired', cls: 'pl-bad' } : { t: 'JCI', cls: 'pl-ok' }] : i === 1 ? [{ t: 'NABH', cls: 'pl-ok' }] : [{ t: 'Not accredited', cls: 'pl-grey' }]
    }));
    e.regs = show('registration') && !hasRegs ? 'Add the registration this provider operates under.' : '';
    const addReg = () => { if (hasRegs) { PH.soon('Adding another registration'); return; } set({ regs: true }); PH.toast('Added a sample Clinical Establishment registration.', 'info'); };
    const addAcc = () => { if (hasAccs) { PH.soon('Adding another accreditation'); return; } set({ accs: true }); PH.toast('Added sample NABH and JCI accreditations.', 'info'); };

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
      people: contacts.length > 0 && admins.length > 0,
      legal: !!trim(v.legalName) && !!trim(v.addr1) && /^[0-9]{6}$/.test(v.pin || '') && !!trim(v.city) && !!trim(v.state) && panOk && (gst !== 'reg' || gstOk) && (!showId || idOk),
      registration: hasRegs,
      brand: cur.pass
    };
    const errCount = {
      identity: [!trim(v.orgName), !showAvail].filter(Boolean).length,
      people: [!contacts.length, !admins.length].filter(Boolean).length,
      legal: [!trim(v.legalName), !trim(v.addr1), !/^[0-9]{6}$/.test(v.pin || ''), !trim(v.city), !trim(v.state), !panOk, gst === 'reg' && (!gCode || gMismatch), gst === 'reg' && !gEntOk, gst === 'reg' && !gChkOk, showId && !idOk].filter(Boolean).length,
      registration: hasRegs ? 0 : 1,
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
        set({ tried: Object.assign({}, st.tried, { [k]: true }), tries });
        Vue.nextTick(() => {
          const el = document.querySelector('#' + k + ' [aria-invalid="true"], #' + k + ' .ferr');
          if (!el) return;
          el.scrollIntoView({ behavior: smooth(), block: 'center' });
          if (/^(INPUT|SELECT)$/.test(el.tagName)) el.focus({ preventScroll: true });
        });
        return;
      }
      const d = Object.assign({}, done, { [k]: true });
      set({ confirmed: Object.assign({}, conf, { [k]: true }) });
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
      if (show(k) && !valid[k]) return { t: 'Needs fixing', cls: 'pl-bad' };
      return { t: 'To fill', cls: 'pl-todo' };
    };
    const SUM = {
      identity: title + ' · ' + loginHost,
      people: plural(contacts.length, 'contact') + ' · ' + plural(admins.length, 'administrator'),
      legal: ENTITY_LABEL[entity] + ' · PAN ' + pan + (gst === 'reg' ? ' · GSTIN ' + gstin : gst === 'none' ? ' · Not registered for GST' : ' · GST applied for'),
      registration: (hasRegs ? '1 registration' : 'No registration') + ' · ' + (hasAccs ? '2 accreditations' : 'No accreditations'),
      brand: cur.name + ' · ' + v.tz.split(' ')[0] + ' · ' + v.cur.split(' ')[0] + ' · ' + v.lang
    };
    const sec = {};
    const stillToFill = REQUIRED.filter((x) => !done[x]);
    ORDER.forEach((k) => {
      const nk = nextAfter(k);
      const n = k === 'brand' ? errCount.brand : (show(k) ? errCount[k] : 0);
      /* Only a section with another one after it says "continue". The last section, or one where everything else
         is done, just saves: moving on to Facilities is the job of the bar at the bottom. */
      const goesOn = k !== LAST && !!nk;
      const hint = goesOn ? 'Next: ' + NAMES[nk]
        : k !== LAST ? 'Every other section is complete'
          : stillToFill.length === 1 ? 'Still to fill: ' + NAMES[stillToFill[0]]
            : stillToFill.length ? stillToFill.length + ' required sections still to fill' : 'This is the last section';
      sec[k] = {
        id: k, open: isOpen(k), done: done[k], status: status(k),
        toggle: () => (st.open === 'all' ? set({ shut: Object.assign({}, st.shut, { [k]: !(st.shut || {})[k] }) }) : set({ open: st.open === k ? null : k })),
        showSum: !isOpen(k) && done[k], summary: SUM[k],
        cta: goesOn ? 'Save and continue' : 'Save', arrow: goesOn,
        hint,
        errCount: n,
        errText: k === 'brand' ? 'Pick a colour that passes contrast, or skip for now.' : n === 1 ? '1 thing to fix before you continue' : n + ' things to fix before you continue',
        tryN: (st.tries || {})[k] || 0,
        save: saveSection(k),
        skip: k === 'brand' && pending('brand') ? skipBrand : null
      };
    });

    /* ---------- Progress, checks and the stepper ---------- */
    const doneCount = REQUIRED.filter((k) => done[k]).length;
    const left = 4 - doneCount;
    const readOnly = !!st.ro;
    const sections = ORDER.map((k) => {
      const opt = k === 'brand';
      const bad = !done[k] && (opt ? !cur.pass : show(k) && !valid[k]);
      return {
        name: NAMES[k], href: '#' + k, done: done[k], opt: opt && !done[k] && !bad, todo: !done[k] && (!opt || bad),
        right: done[k] ? 'Complete' : bad ? 'Needs fixing' : opt ? 'Optional' : 'To fill',
        rc: done[k] ? '#12704B' : bad ? '#B42318' : opt ? '#5A6080' : '#9A4A00',
        go: () => PH.scrollToSection(k, true)
      };
    });
    const checks = [];
    checks.push(showAvail ? ['ok', loginHost + ' is available'] : showTaken ? ['bad', addr + '.positivehealth.com is taken'] : ['warn', 'Web address not confirmed yet']);
    if (!contacts.length || !admins.length) checks.push(['warn', 'Add a primary contact and an administrator']);
    checks.push(panOk ? ['ok', 'PAN format is valid'] : pan ? ['warn', 'PAN is incomplete'] : ['warn', 'PAN still needed']);
    if (gst === 'reg') {
      if (gMismatch) checks.push(['bad', 'GSTIN is for ' + gStateName + ', not ' + v.state]);
      else if (gstOk) checks.push(['ok', 'GSTIN uses this PAN and ' + gStateName]);
      else checks.push(['warn', 'GSTIN still needed']);
    } else if (gst === 'none') checks.push(['info', 'No GSTIN: non-registration declared in KYC']);
    else checks.push(['warn', 'GSTIN to be added once issued']);
    if (showId) checks.push(idOk ? ['ok', E[5].charAt(0).toUpperCase() + E[5].slice(1) + ' format is valid'] : idBad ? ['bad', E[5].charAt(0).toUpperCase() + E[5].slice(1) + ' format looks wrong'] : ['warn', E[5].charAt(0).toUpperCase() + E[5].slice(1) + ' still needed']);
    else checks.push(['ok', 'No company number needed for this entity type']);
    if (!hasRegs) checks.push(['warn', 'Add at least one registration']);
    else if (hasAccs && jci === 'expired') checks.push(['warn', 'JCI accreditation expired on 15 Nov 2026']);
    if (!cur.pass) checks.push(['bad', 'Brand colour fails contrast, so it won’t be saved']);
    checks.push(['info', 'Legal details, registrations and accreditations are verified in KYC']);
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
      copied: !!st.copied,
      copy: () => {
        try { navigator.clipboard.writeText('https://' + loginHost); } catch (err) { /* clipboard blocked */ }
        set({ copied: true });
        setTimeout(() => set({ copied: false }), 1600);
      },
      contacts, admins, addContact, addAdmin,
      entity, onEntity: (ev) => set({ entity: ev.target.value }),
      showId, noId: !showId, idLabel: E[1], idHint: E[2], idPh: E[3], idNeed: E[4],
      idEmpty, idBad, idOk,
      seg, segBad, segHint: st.segHint || '', pan, panOk,
      gstReg: gst === 'reg', gstNone: gst === 'none', gstPending: gst === 'pending',
      setGstReg: () => set({ gst: 'reg' }), setGstNone: () => set({ gst: 'none' }), setGstPending: () => set({ gst: 'pending' }),
      gstStates: PH.GST_STATES, gCode, gAuto, gStateName, gEnt, gChk, gstin, gstOk,
      onGstState: (ev) => set({ v: Object.assign({}, v, { gstState: ev.target.value }) }),
      onGstEnt: oneChar('gstEnt', /[^0-9A-Z]/g, 'f-gstChk'), onGstChk: oneChar('gstChk', /[^0-9A-Z]/g, null),
      hasRegs, hasAccs, addReg, addAcc, jci, jciUntil: JCI[0], jciNote: JCI[1], jciNoteColor: JCI[2], coverage, fac1, fac12, ceNo: p.ce,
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
      doneCount, donePct: (doneCount * 25) + '%',
      leftText: left === 0 ? 'All required sections complete' : left + (left === 1 ? ' section' : ' sections') + ' left to fill',
      sections,
      checks: checks.map((c) => ({ t: c[1], color: C[c[0]], icon: ICON[c[0]] })),
      steps,
      stagePill: readOnly ? { t: 'Submitted', cls: 'pl-ind' } : left === 0 ? { t: 'Ready to continue', cls: 'pl-ok' } : { t: 'In progress', cls: 'pl-ind' },
      dueText: readOnly ? 'Submitted by ' + p.lead + ' · Mon 30 Nov' : p.lead + ' · due Fri 4 Dec · 2 days left',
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
    template: `<div class="sec-h" @click="s.toggle">
<span class="sec-n" :class="{ok: s.done}"><svg v-if="s.done" class="ic draw" viewBox="0 0 24 24" aria-hidden="true" style="width:15px;height:15px;stroke-width:2.8"><path d="M5 12l5 5 9-10" /></svg><template v-else>{{ n }}</template></span>
<div class="sec-hx">
<h2 :id="hid" class="sec-t"><button type="button" class="sec-btn" :aria-expanded="s.open ? 'true' : 'false'" :aria-controls="'b-' + s.id">{{ title }}</button></h2>
<p class="sec-d" :class="{sum: s.showSum}" :key="s.showSum ? 'sum' : 'desc'" data-fx>{{ s.showSum ? s.summary : desc }}</p>
</div>
<span class="pl" :class="s.status.cls" :key="s.status.t" data-fx>{{ s.status.t }}</span>
<svg class="ic chev-s" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
</div>`
  };

  /* Section footer: what's left to fix, and the Save and continue button */
  PH.SecFoot = {
    props: { s: Object },
    template: `<div class="sec-foot">
<div aria-live="polite" style="flex:1 1 220px;min-width:0">
<span v-if="s.errCount" class="sec-err" :key="'e' + s.tryN" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5h.01" /></svg>{{ s.errText }}</span>
<span v-else class="sec-hint">{{ s.hint }}</span>
</div>
<div class="sec-acts">
<button v-if="s.skip" type="button" class="b2" @click="s.skip">Skip for now</button>
<button type="button" class="b1" :class="{shake: s.tryN && s.errCount}" :key="'b' + s.tryN" @click="s.save">{{ s.cta }}<svg v-if="s.arrow" class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
</div>
</div>`
  };

  PH.OrgScreen = {
    name: 'OrgScreen',
    components: { SecHead: PH.SecHead, SecFoot: PH.SecFoot },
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
