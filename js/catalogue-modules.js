/* The 96 modules of the catalogue, by category. Names, descriptions, provider types, statuses and versions come from the approved list.
   One line per module: name | what it covers | who it is built for | release.
   Built for: H hospitals, C clinics, R rehab centres, P pharmacies, L labs, D diagnostic centres, or * for every type.
   Release: "live 1.3 2026-10" (the day is added when it is known), "beta 0.7", or nothing when it is planned. */
(function () {
  const TYPE = { H: 'Hospitals', C: 'Clinics', R: 'Rehab centres', P: 'Pharmacies', L: 'Labs', D: 'Diagnostic centres' };
  const LIST = {
    'Core platform': `
Notifications and alerts | In-app alerts for staff and outbound messages to patients and caregivers | * | beta 0.7
Secure messaging | Conversations between staff, care teams, patients and caregivers | * | beta 0.6
Users, roles and permissions | Staff accounts, roles, facility and department scope | * | live 1.3 2026-10
Documents and e-signature | Storage, signing and version history for clinical and business documents | * | beta 0.7
Masters and terminology | Shared lists such as services, rate lists, codes and units | * | beta 0.7
Audit log | Every sign-in and change, exportable | * | live 1.3 2026-10
Identity and access | Sign-in, roles, MFA and lock screen | * | live 1.5 2026-10
Configuration and versioning | Modules, entitlements and department configuration | * | live 1.2 2026-10
Organisation and facilities | Provider, facility, department and unit structure | * | live 1.5 2026-10
ABDM and interoperability | ABHA linking, health records exchange and FHIR APIs | *`,
    'Patient access': `
Patient registration | One patient record per provider, ID capture and family links | * | beta 0.6
Appointments and scheduling | Booking across departments, recurring visits, reminders | HRC | beta 0.7
Referrals | Internal and external referrals with acceptance | HRC | beta 0.6
Contact centre and CRM | Enquiries, call-backs, campaigns | HRC
Online booking and patient portal | Web and app booking, payments and reports for patients | HRCLD
Teleconsultation | Video consults, e-prescriptions and follow-up calls | HRC
Queue Management System | Kiosk tokens with name and mobile, counter screens, waiting-area displays and live phone tracking · Essentials, Plus or Pro by package | HRCDL | live 2.0 2026-11`,
    'Clinical care': `
Clinical records | Shared problem list, notes, documents and allergies | HRC | beta 0.6
OPD | Doctor consultations and prescriptions in outpatient clinics | HRC
IPD and ward management | Admission, beds, ward rounds, discharge | H
Nursing | Vitals, care charts, medication administration, handover | H
Emergency and critical care | Triage, ER board, ICU charting | H
Ward and bed management | Bed board, allotment, transfers, housekeeping status | H
Labour room and NICU | Partograph, newborn records, NICU charting | H
Orders and e-prescriptions | Medication, lab, imaging and procedure orders with checks | HC
Day care | Short-stay procedures and infusions | HC
Dietetics and kitchen | Diet orders, kitchen indents and meal tracking | HR
Infection control | HAI surveillance, isolation and hand-hygiene audits | H
Medico-legal | MLC register, police intimation and secure records | H`,
    'Specialities': `
Rehabilitation | Multidisciplinary rehab from referral to discharge and follow-up | HRC | live 2.4 2026-11-03
Ophthalmology | Optometry, device readings, cataract and laser pathways, glasses Rx | HC
Opticals | Frames and lenses, orders, lab tracking, delivery | HC
Dentistry | Charting, phased plans, multi-sitting treatment, lab work, recalls | HC
Cardiology | ECG, echo, cath lab, cardiac rehab | H
Maternity and IVF | Antenatal visits, cycles, embryology records | HC
Oncology and day-care chemo | Regimens, cycles, dose checks, tumour board | H
Dialysis | Sessions, machines, vascular access, consumables | HC
Mental health | Assessments, therapy notes, Mental Healthcare Act forms | HC
Palliative care | Comfort-focused care in hospital, clinic and at home, with family support | HC
Home care | Visit scheduling, nurse app, equipment on rent | HRC
Health check-ups | Packages, test panels, reports, corporate camps | HCDL
Immigration health check-up | Packages, test panels, certificates, embassy reports | HD
Peripheral clinics | Outreach clinics, camps, screening, referrals | H
Paediatrics and immunisation | Growth charts, vaccination schedules and reminders | HC
Orthopaedics | Fracture clinics, implants and post-op pathways | HC
Neurology | Stroke pathways, EEG and EMG, epilepsy clinics | H
Dermatology and cosmetology | Lesion photos, procedure packages, follow-ups | HC
ENT and audiology | Audiometry, hearing aids and ENT procedures | HC
AYUSH | Ayurveda, homeopathy and other traditional systems | HC`,
    'Blood and tissue banks': `
Organ donation and transplant coordination | Deceased and living donation, registry reporting and recipient matching | H
Eye bank | Cornea donation from pledge to transplant, with full traceability | H
Blood bank | Donors, stock, cross-match, issue and returns | H`,
    'Diagnostics': `
Laboratory | Orders, samples, results and validation | HCL | live 1.5 2026-10
Radiology | Imaging orders, worklists and reports | HD | live 1.5 2026-10
Diagnostic centre operations | Walk-in tests, packages and home collection | DL
Sample collection and home collection | Collection centres, phlebotomists and home visits | LDH
B2B and franchise lab network | Partner labs, franchise centres and outsourced tests | LD
Laboratory quality control | Internal and external QC, Westgard rules and calibration | LDH`,
    'Pharmacy and supply chain': `
Pharmacy | Dispensing, stock and returns | HCP | live 1.4 2026-10
Inventory | Shared stock across stores and departments | * | live 1.5 2026-10
Procurement | Indents, purchase orders and receipts | * | live 1.2 2026-10
Equipment management | Assets, maintenance and usage | HRCD | beta 0.8
Retail pharmacy and POS | Counter sales, prescriptions and loyalty for pharmacies | PHC
Pharmacy chain management | Multiple stores, central purchasing and stock transfers | P
Online orders and delivery | Prescription uploads, home delivery and order tracking | PHL`,
    'Revenue and billing': `
Billing and packages | Charges, packages, payments and receipts | * | beta 0.7
Insurance and TPA | Pre-authorisation, claims and denials | H | beta 0.6
Collections and financial reporting | Receivables, collections and day-end | *
Government and corporate schemes | PM-JAY, CGHS, ECHS and corporate credit accounts | HRCLD
Finance and accounting | Ledgers, receivables, payables and GL export | *
Pricing and tariffs | Rate lists, payer tariffs, discounts and approvals | *`,
    'Procedures and theatres': `
Theatre and procedure scheduling | Theatre lists, checklists and procedure notes | H
Cath lab and interventional suites | Cath lab scheduling, devices and procedure reports | H
Endoscopy and minor procedures | Procedure rooms, scopes and reports | HC`,
    'Apps and patient experience': `
Patient app | Patient and caregiver app for booking, care, records and payments | * | beta 0.8
Doctor and clinician app | Mobile and tablet app for doctors, therapists and nurses | HRC | beta 0.6
Feedback and complaints | Surveys, complaints and escalation | * | beta 0.6
Patient Engagement · shared capability | Reusable programme builder · reminders, follow-up tasks, optional milestones and benefits · any module can attach a programme | HRC | beta 0.6`,
    'Quality and governance': `
Quality and incidents | Incidents, audits and indicators | HRC | beta 0.7
Consent and privacy | Consent records and data-sharing preferences | *
Credentialing and privileges | Clinician licences, privileges and renewals | HRC
Accreditation (NABH, JCI) | Indicators, audits and evidence for accreditation | HRLD`,
    'Reporting and analytics': `
Reports and analytics | Operational, clinical and financial dashboards | * | beta 0.6
Statutory and regulatory reports | Government returns, disease notifications and registers | *
Data export and warehouse | Scheduled exports and analytics data feeds | *`,
    'Hospital support services': `
CSSD | Sterilisation cycles, instrument sets, tracking | H
Biomedical engineering | Equipment register, maintenance, calibration, breakdowns | HRD
Housekeeping and linen | Room turnaround, linen issue and laundry | H
Ambulance and transport | Dispatch, trips, crew, GPS tracking | H
Mortuary | Body register, release, cold storage | H
HR and payroll | Staff records, rosters, attendance, payroll | *`,
    'Platform administration': `
Support and helpdesk | Tickets, SLAs and knowledge base for providers | * | live 1.2 2026-10
Deployment and hosting | Shared cloud, dedicated or on-premise deployments | * | live 1.2 2026-10
Subscriptions and billing | Plans, quotes, subscriptions and renewals | * | live 1.2 2026-10
Branding and domains | Logos, colours, custom domains and hosting | * | live 1.3 2026-10
Integration management | Connections to other systems | *`
  };
  PH.CAT_TYPES = Object.values(TYPE);
  PH.CAT_CATS = Object.keys(LIST);
  PH.CAT_MODULES = PH.CAT_CATS.reduce((all, cat) => all.concat(LIST[cat].trim().split('\n').map((line) => {
    const [name, about, who, rel] = line.split('|').map((x) => x.trim()), [status, ver, date] = (rel || 'planned').split(' ');
    return {
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), name, about, cat, status,
      types: who === '*' ? PH.CAT_TYPES.slice() : who.split('').map((k) => TYPE[k]),
      ver: ver ? ver + (status === 'beta' ? ' beta' : '') : '', date: date || '', caps: []
    };
  })), []);
})();
