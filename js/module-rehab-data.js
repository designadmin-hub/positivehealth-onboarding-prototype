/* Module catalogue: the feature catalogue, release checks, role menus, usage and releases, word for word from the old screens. */
(function () {
  // name, detail, depends on, provider types, protected control, state in the prototype, available
  const FEATURES = [
    ['disciplines', 'Disciplines as independent services', 'physio, OT, speech, swallowing, psychology, nutrition', 'Module configuration', 'All', 'Always on', 'Working', 'core'],
    ['review', 'Consultant review before therapy', 'consultant-first flow', 'Clinical records', 'All', 'Always on', 'Working', 'core'],
    ['plan', 'One shared care plan', '', 'Clinical templates', 'All', 'Always on', 'Working', 'core'],
    ['soap', 'SOAP session notes and signing', 'six discipline templates', 'Clinical templates', 'All', 'Always on', 'Working', 'core'],
    ['packages', 'Therapy packages', 'sold after the plan', 'Finance and billing', 'All', '', 'Working', 'switch'],
    ['home', 'Home visits', '', 'Appointments and scheduling', 'All', '', 'Working', 'switch'],
    ['ipd', 'IPD bedside therapy', 'demo provider wards', 'IPD and ward management', 'Hospitals', '', 'Working', 'switch'],
    ['prom', 'PROM and PREM questionnaires', '', 'Patient app', 'All', '', 'Working', 'switch'],
    ['tele', 'Teleconsultation', '', 'Telemedicine', 'All', 'Production dependency', 'Planned', 'planned']
  ].map(([id, name, sub, needs, types, guard, state, kind]) => ({ id, name, sub, needs, types, guard, state, kind }));

  const CHECKS = [
    ['Core features stay on', '4 core features'],
    ['Planned features stay unavailable', 'A planned feature cannot be released before it is built'],
    ['Every role keeps My day', 'My day is where every role starts'],
    ['Disciplines, at least one active', '6 active']
  ];

  const DESK_PAGES = ['My day', 'Appointments', 'Registration', 'Patients', 'Qline', 'Waiting room', 'Referrals', 'Enquiries', 'Packages and payments',
    'Patient accounts', 'Receipts and refunds', 'Calendar', 'Online bookings', 'Waitlist', 'No-shows', 'Patient requests', 'Pre-registrations', 'Daycare beds',
    'Class roll call', 'Group classes', 'Document requests', 'Day closing', 'Operations report', 'Reports', 'KD Appointments'];

  const TPL = 'Platform template, not changed yet', PRE = 'Before release tracking', NOT = 'Not live yet';
  const RUNS = [
    ['KD Hospitals', 'Multi-department hospital', 'In use', 'v1, Tue 1 Dec 2026, 10:20', PRE],
    ['Clinic Network', 'Clinic network', 'In use', TPL, PRE],
    ['Heart Institute', 'Specialty hospital', 'In use', TPL, PRE],
    ['Metro Physio Clinics', 'Clinic network', 'In use', TPL, PRE],
    ['Eye Hospital', 'Specialty hospital', 'Suspended', TPL, NOT],
    ['Physio Centre', 'Rehabilitation centre', 'Archived', TPL, NOT],
    ['Day Care Centre', 'Day-care centre', 'Cancelled', TPL, NOT]
  ].map(([name, kind, ops, config, live]) => ({ name, kind, ops, config, draft: 'None', live, module: 'Approved' }));

  PH.MODREHAB = {
    FEATURES, CHECKS, DESK_PAGES, RUNS,
    LIVE: { v: 3, on: 'Mon 30 Nov 2026', at: 'Mon 30 Nov 2026, 12:00' },
    CHOICES: ['Default on', 'Optional', 'Not offered'],
    VERSIONS: [
      { v: 'v3', date: 'Mon 30 Nov 2026', change: 'Current platform release', state: 'Live' },
      { v: 'v1', date: 'Thu 15 Oct 2026', change: 'First release', state: 'No snapshot' }],
    USAGE: [['Readiness', 'Live'], ['Providers entitled', '3'], ['Enabled at KD Hospital', 'Yes'], ['Latest release', '2.4, 3 Nov 2026']],
    COUNTS: [
      ['4 of 7', 'In use', 'live providers with the module approved'],
      ['4 up to date', 'Latest published', 'no draft waiting'],
      ['0', 'Draft waiting', 'changes not yet in operations'],
      ['3', 'Not live yet', 'set-up, awaiting approval or not in plan']],
    PUBLISHED: [{ provider: 'KD Hospitals', v: 'v1', state: 'In use now', on: 'Tue 1 Dec 2026', by: 'Vishwas Karulkar', change: 'Rehab operations moved into KD settings, values as used before' }],
    RELEASES: [
      ['Release 2.4', '3 Nov 2026', 'Swallowing as its own discipline, SOAP note templates', 'KD Hospital'],
      ['Release 2.3', '15 Oct 2026', 'Home visits and visit times', 'KD Hospital'],
      ['Release 2.2', '1 Oct 2026', 'IPD bedside assessment and IPD-to-OPD handover', 'KD Hospital'],
      ['Release 2.1', '20 Sep 2026', 'First release, consultant-first pathway, sessions, packages', 'KD Hospital']]
  };
})();
