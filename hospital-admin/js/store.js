/* Sample data, the side menu, state and routing. Values come from the old app's screens; the people are made up. */
(function () {
  PH.HOSPITAL = 'KD Hospitals';
  PH.FACILITY = { name: 'KD Hospital', code: 'CE GJ/AMC/CE/2019/0457 · NABH', type: 'Main hospital', location: 'Ahmedabad, Gujarat' };
  PH.ME = { f: 'Kavya', l: 'Nair', role: 'Managing Director · Hospital Administrator' };
  PH.TODAY = '18 Dec 2026';
  PH.SERVICES = ['Physiotherapy', 'Occupational therapy', 'Speech therapy', 'Swallowing therapy', 'Psychology', 'Nutrition'];
  /* The old screens list skills for Physiotherapy only */
  PH.SKILLS = { Physiotherapy: ['Neuro rehab', 'Gait training', 'Spine', 'Cardiac rehab', 'Orthopaedic post-op', 'Sports injuries', 'Spinal cord injury'] };
  PH.ROLES = ['Physiotherapist', 'Front desk', 'Administrator'];
  PH.clone = (x) => JSON.parse(JSON.stringify(x));
  PH.initials = (p) => (p.f.charAt(0) + p.l.charAt(0)).toUpperCase();

  const ADMINS = [
    { id: 5, f: 'Nikhil', l: 'Desai', email: 'nikhil.desai@example.com', role: 'Administrator', rank: 'Secondary', scope: [], skills: [], status: 'Invited', when: '' },
    { id: 6, f: 'Kavya', l: 'Nair', email: 'kavya.nair@example.com', role: 'Administrator', rank: 'Primary', scope: [], skills: [], status: 'Active', when: 'Joined 18 Dec 2026' }
  ];
  const STAFF = [
    { id: 1, f: 'Divya', l: 'Rao', email: 'divya.rao@example.com', role: 'Front desk', scope: [], skills: [], status: 'Invited', when: 'Sent 18 Dec 2026, 18:25' },
    { id: 2, f: 'Karan', l: 'Mehta', email: 'karan.mehta@example.com', role: 'Front desk', scope: [], skills: [], status: 'Revoked', when: 'Withdrawn 18 Dec 2026' },
    { id: 3, f: 'Asha', l: 'Patel', email: 'asha.patel@example.com', role: 'Physiotherapist', scope: ['Physiotherapy'], skills: ['Neuro rehab', 'Gait training'], status: 'Invited', when: 'Sent 18 Dec 2026, 15:38' },
    { id: 4, f: 'Rohan', l: 'Shah', email: 'rohan.shah@example.com', role: 'Front desk', scope: [], skills: [], status: 'Invited', when: 'Sent 18 Dec 2026, 16:03' }
  ];
  PH.SCENARIOS = [
    { id: 'team', label: 'Team invited', time: '18:25', departments: [{ id: 1, name: 'Rehabilitation', services: ['Physiotherapy', 'Psychology'] }], people: STAFF.concat(ADMINS) },
    { id: 'start', label: 'Just started', time: '14:40', departments: [], people: ADMINS }
  ];

  const I = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    tick: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 12l3 3 5-6"/>',
    building: '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M3 21h18M8 7h4M8 11h4M8 15h4"/>',
    box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.600-2.200C13 17 14 16 15.500 16H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10zM7.500 12h.01M9.500 7.500h.01M15 7.500h.01"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.500-3.800 9c-2.500-2.500-3.800-5.500-3.800-9S9.500 5.500 12 3z"/>',
    server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.500h.01M7 16.500h.01"/>',
    pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
    form: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    lines: '<path d="M4 6h16M4 12h16M4 18h10"/>',
    heart: '<path d="M12 20s-8-4.800-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 9c0 6.200-8 11-8 11z"/>',
    phone: '<rect x="6" y="2.500" width="12" height="19" rx="2.500"/><path d="M11 18h2"/>',
    pill: '<rect x="1.500" y="8" width="21" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M9 9l6 6"/>',
    flask: '<path d="M9 3h6M10 3v6l-5.500 9.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7.500 15h9"/>',
    scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 12h8M12 8v8"/>',
    truck: '<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="17.500" cy="18" r="2"/>',
    people: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.8-3.600 3.400-5.500 6.500-5.500s5.700 1.900 6.500 5.500M16 4.500a3.500 3.500 0 0 1 0 7M18 14.800c1.800.7 3 2.500 3.500 5.200"/>',
    key: '<circle cx="8" cy="15.500" r="4.500"/><path d="M11.200 12.300L20 3.500M16 7.500l3 3M13.500 10l2 2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4"/>',
    lock: '<rect x="5" y="11" width="14" height="9.500" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    clock: '<path d="M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5M12 7v5l3.500 2"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.600 2.200c-.7.4-1.100.9-1.100 1.800M12 16.800h.01"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9.500 8h5M9.500 12h5"/>'
  };
  /* screen names a page in js/pages.js. A menu without one opens a page that says it is still to be designed. */
  PH.NAV = [
    ['Start', [['Overview', 'grid', 'OverviewPage'], ['Hospital setup', 'tick']]],
    ['Organisation', [['Organisation & Facilities', 'building', 'FacilitiesPage'], ['Departments', 'box', 'DepartmentsPage'], ['Branding', 'palette', 'BrandingPage'], ['Domains', 'globe'], ['Hosting and deployment', 'server']]],
    ['Modules', [['Rehabilitation', 'pulse'], ['Appointments & Scheduling', 'cal'], ['Finance & Billing', 'card'], ['Patient registration', 'form'], ['Qline', 'lines'], ['Patient Engagement', 'heart'], ['Patient app', 'phone'], ['Pharmacy', 'pill'], ['Laboratory', 'flask'], ['Radiology & diagnostics', 'scan'], ['Supply chain', 'truck']]],
    ['People', [['People & Access', 'people', 'PeoplePage'], ['Roles and permissions', 'key']]],
    ['Governance', [['Approvals', 'shield'], ['Data and privacy', 'lock', null, 1], ['Reports & Change History', 'clock'], ['Support', 'help']]],
    ['Account', [['Subscription & Invoices', 'receipt']]]
  ].map(([h, items]) => ({ h, items: items.map(([l, i, screen, badge]) => {
    const slug = l.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return { l, i: I[i], screen, badge, group: h, slug, href: '#/' + slug, tone: { Start: 'amber', Organisation: 'cyan', Modules: 'blue', People: 'violet', Governance: 'green', Account: 'rose' }[h] };
  }) }));
  PH.MENUS = PH.NAV.reduce((a, g) => a.concat(g.items), []);

  let navMin = false;
  try { navMin = localStorage.getItem('ph-hospital-nav') === 'min'; } catch (e) { /* storage is off */ }
  const S = PH.store = Vue.reactive({
    page: PH.MENUS[0].slug, scenario: null, time: '', run: 0, departments: [], people: [],
    drawer: null,
    proto: { open: false, reduce: window.matchMedia('(prefers-reduced-motion: reduce)').matches },
    ui: { menu: false, nav: false, navMin, toasts: [], modal: null }
  });
  PH.menu = (slug) => PH.MENUS.find((m) => m.slug === slug);
  PH.setNavMin = (v) => { S.ui.navMin = v; try { localStorage.setItem('ph-hospital-nav', v ? 'min' : 'full'); } catch (e) { /* storage is off */ } };

  let toastId = 0;
  PH.dismissToast = (id) => { const i = S.ui.toasts.findIndex((t) => t.id === id); if (i > -1) S.ui.toasts.splice(i, 1); };
  PH.toast = (text, kind) => {
    const t = { id: ++toastId, text, kind: kind || 'info', ms: 4200 };
    S.ui.toasts.push(t);
    if (S.ui.toasts.length > 3) S.ui.toasts.shift();
    setTimeout(() => PH.dismissToast(t.id), t.ms);
  };
  PH.soon = (l) => PH.toast(l + ' isn’t part of this prototype yet.');

  /* What the pages work out from the lists */
  PH.staff = () => S.people.filter((p) => p.role !== 'Administrator' && p.status !== 'Revoked');
  PH.nextId = (list) => list.reduce((m, x) => Math.max(m, x.id), 0) + 1;

  PH.applyScenario = (id) => {
    const s = PH.SCENARIOS.find((x) => x.id === id) || PH.SCENARIOS[0];
    Object.assign(S, { scenario: s.id, time: s.time, departments: PH.clone(s.departments), people: PH.clone(s.people), drawer: null, run: S.run + 1 });
    S.ui.modal = null;
  };
  PH.go = (slug) => { location.hash = '#/' + slug; };
  PH.setScenario = (id) => { PH.applyScenario(id); history.replaceState(null, '', '#/' + S.page + (id === PH.SCENARIOS[0].id ? '' : '?s=' + id)); };
  function onRoute() {
    const [path, q] = location.hash.replace(/^#\/?/, '').split('?'), asked = new URLSearchParams(q || '').get('s');
    if (!S.scenario || (asked && asked !== S.scenario)) PH.applyScenario(asked);
    S.page = (PH.menu(path) || PH.MENUS[0]).slug;
    S.drawer = null; S.ui.modal = null; S.ui.menu = false; S.ui.nav = false;
    document.title = PH.menu(S.page).l + ' · ' + PH.HOSPITAL;
    window.scrollTo(0, 0);
  }
  PH.startRouter = () => { window.addEventListener('hashchange', onRoute); onRoute(); };
})();
