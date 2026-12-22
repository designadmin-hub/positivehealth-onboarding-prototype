/* Prototype data. "Today" is fixed so every date in the story lines up. */
window.PH = window.PH || {};

PH.TODAY = '2026-12-02';
PH.ME = 'Jeeva Kumar';
PH.LEADS = ['Anyone', 'Me', 'Meghna Pillai', 'Rohan Das', 'Ananya Rao'];

PH.STATUS = {
  risk: { label: 'At risk', dot: '#D92D20' },
  attention: { label: 'Needs attention', dot: '#C27803' },
  ontrack: { label: 'On track', dot: '#2E9E6A' },
  ready: { label: 'Ready to create', dot: '#4650C6' }
};

/* stages: Organisation, Facilities, Modules, Plan and billing, KYC, Final review */
PH.PROVIDERS = [
  {
    id: 'PRV-10048', name: 'KD Hospitals', type: 'Multi-speciality hospital', orgType: 'Multi-speciality hospital',
    status: 'risk', progress: 57, overdue: 2, next: { label: 'Plan and billing', owner: 'Kavya Iyer' },
    golive: '2026-12-02', conflict: true, lead: 'Meghna Pillai', started: '2026-10-19',
    stages: [['done'], ['overdue', 60], ['done'], ['overdue', 0], ['progress', 25], ['locked']],
    slug: 'kdh', sugg: ['kdh', 'kd-hospitals', 'kdh-ahmedabad'], legal: 'KD Hospitals Private Limited', entity: 'pvt',
    cin: 'U85110GJ2001PTC039876', addr1: 'Plot 14, Science City Road', addr2: 'Sola', pin: '380060', city: 'Ahmedabad', state: 'Gujarat',
    pan: 'AABCK1234L', gstin: '24AABCK1234L1Z5', domain: 'kdhospitals.in', fac: ['Ahmedabad', 'Vadodara', 'Surat'], ce: 'GJ/AMC/CE/2019/0457',
    ppl: { c: [['Rajesh Kumar', 'Hospital Director', '+91 98250 XXXXX'], ['Priya Nair', 'Finance Manager', '+91 99090 XXXXX']], a: [['Suresh Prakash', 'IT Manager'], ['Anita Desai', 'Operations Head']] }
  },
  {
    id: 'PRV-10046', name: 'Pearl Dental Studio', type: 'Dental clinic chain', orgType: 'Clinic or clinic chain',
    status: 'ready', progress: 100, overdue: 0, next: { create: true },
    golive: '2026-12-04', conflict: false, lead: 'Rohan Das', started: '2026-10-05',
    stages: [['done'], ['done'], ['done'], ['done'], ['done'], ['done']],
    slug: 'pearl-dental', sugg: ['pearl-dental', 'pearldental', 'pearl-dental-mumbai'], legal: 'Pearl Dental Studio Private Limited', entity: 'pvt',
    cin: 'U85130MH2015PTC264512', addr1: '3rd Floor, Link Square, Linking Road', addr2: 'Bandra West', pin: '400001', city: 'Mumbai', state: 'Maharashtra',
    pan: 'AAFCP4821K', gstin: '27AAFCP4821K1Z3', domain: 'pearldental.in', fac: ['Bandra', 'Andheri', 'Thane'], ce: 'MH/MUM/CE/2016/1182',
    ppl: { c: [['Farah Sheikh', 'Managing Director', '+91 98200 XXXXX'], ['Nitin Joshi', 'Accounts Head', '+91 98670 XXXXX']], a: [['Kiran Rao', 'IT Lead'], ['Sneha Kulkarni', 'Clinic Operations Manager']] }
  },
  {
    id: 'PRV-10044', name: 'Narmada Heart Institute', type: 'Cardiac speciality centre', orgType: 'Single-speciality hospital',
    status: 'ontrack', progress: 100, overdue: 0, next: { label: 'Final review', owner: 'Meghna Pillai' },
    golive: '2026-12-07', conflict: false, lead: 'Meghna Pillai', started: '2026-09-28',
    stages: [['done'], ['done'], ['done'], ['done'], ['done'], ['progress']],
    slug: 'narmada-heart', sugg: ['narmada-heart', 'nhi', 'narmada-heart-vadodara'], legal: 'Narmada Heart Institute Private Limited', entity: 'pvt',
    cin: 'U85110GJ2009PTC057731', addr1: 'Race Course Circle', addr2: 'Alkapuri', pin: '390007', city: 'Vadodara', state: 'Gujarat',
    pan: 'AAGCN7310M', gstin: '24AAGCN7310M1Z8', domain: 'narmadaheart.in', fac: ['Vadodara', 'Anand'], ce: 'GJ/VAD/CE/2018/0213',
    ppl: { c: [['Hemant Shah', 'Medical Director', '+91 98240 XXXXX'], ['Rupal Desai', 'Finance Controller', '+91 97250 XXXXX']], a: [['Jignesh Patel', 'Head of IT'], ['Mitali Trivedi', 'Nursing Superintendent']] }
  },
  {
    id: 'PRV-10049', name: 'Coastal Ortho & Spine', type: 'Orthopaedic hospital', orgType: 'Single-speciality hospital',
    status: 'risk', progress: 84, overdue: 1, next: { label: 'KYC', owner: 'Arjun Mehta', blocked: true },
    golive: '2026-12-11', conflict: false, lead: 'Rohan Das', started: '2026-10-12',
    stages: [['done'], ['done'], ['done'], ['progress', 50], ['blocked', 70], ['locked']],
    slug: 'coastal-ortho', sugg: ['coastal-ortho', 'cos', 'coastal-ortho-chennai'], legal: 'Coastal Ortho and Spine Private Limited', entity: 'pvt',
    cin: 'U85110TN2012PTC086410', addr1: '42 Greams Road', addr2: 'Thousand Lights', pin: '600006', city: 'Chennai', state: 'Tamil Nadu',
    pan: 'AAHCC5592Q', gstin: '33AAHCC5592Q1Z1', domain: 'coastalortho.in', fac: ['Chennai', 'Puducherry'], ce: 'TN/CHN/CE/2017/0876',
    ppl: { c: [['Lakshmi Narayanan', 'Chief Executive', '+91 98400 XXXXX'], ['Karthik Raman', 'Finance Manager', '+91 94440 XXXXX']], a: [['Divya Srinivasan', 'IT Manager'], ['Senthil Kumar', 'Operations Manager']] }
  },
  {
    id: 'PRV-10053', name: 'Greenleaf Diagnostics', type: 'Diagnostic lab network', orgType: 'Diagnostic centre',
    status: 'attention', progress: 34, overdue: 2, next: { label: 'Facilities', owner: 'Ananya Rao' },
    golive: '2026-12-15', conflict: false, lead: 'Ananya Rao', started: '2026-11-02',
    stages: [['done'], ['overdue', 40], ['overdue', 30], ['after'], ['todo'], ['locked']],
    slug: 'greenleaf', sugg: ['greenleaf', 'greenleaf-dx', 'greenleaf-bengaluru'], legal: 'Greenleaf Diagnostics Private Limited', entity: 'pvt',
    cin: 'U85195KA2016PTC094221', addr1: '18 Residency Road', addr2: 'Shanthala Nagar', pin: '560001', city: 'Bengaluru', state: 'Karnataka',
    pan: 'AAJCG2047R', gstin: '29AAJCG2047R1Z6', domain: 'greenleafdx.in', fac: ['Bengaluru', 'Mysuru', 'Hubballi'], ce: 'KA/BLR/CE/2020/3391',
    ppl: { c: [['Vivek Hegde', 'Chief Operating Officer', '+91 98450 XXXXX'], ['Shruti Bhat', 'Finance Lead', '+91 99000 XXXXX']], a: [['Manoj Gowda', 'Systems Manager'], ['Rekha Shetty', 'Lab Operations Head']] }
  },
  {
    id: 'PRV-10051', name: 'Sunrise Women & Child Clinic', type: 'Maternity and paediatrics', orgType: 'Single-speciality hospital',
    status: 'ontrack', progress: 80, overdue: 0, next: { label: 'Plan and billing', owner: 'Kavya Iyer' },
    golive: '2026-12-18', conflict: false, lead: 'Ananya Rao', started: '2026-10-26',
    stages: [['done'], ['done'], ['done'], ['progress', 40], ['progress', 60], ['locked']],
    slug: 'sunrise-clinic', sugg: ['sunrise-clinic', 'swcc', 'sunrise-surat'], legal: 'Sunrise Women and Child Clinic Private Limited', entity: 'pvt',
    cin: 'U85110GJ2014PTC080533', addr1: 'Ghod Dod Road', addr2: 'Athwa', pin: '395007', city: 'Surat', state: 'Gujarat',
    pan: 'AAKCS6618T', gstin: '24AAKCS6618T1Z2', domain: 'sunriseclinic.in', fac: ['Surat', 'Navsari'], ce: 'GJ/SRT/CE/2019/0645',
    ppl: { c: [['Neha Mehta', 'Clinic Director', '+91 98790 XXXXX'], ['Paresh Shah', 'Accounts Manager', '+91 98250 XXXXX']], a: [['Ankit Desai', 'IT Coordinator'], ['Pooja Nair', 'Front Office Manager']] }
  },
  {
    id: 'PRV-10050', name: 'Aarogya Rural Health Network', type: 'Rural clinic network', orgType: 'Hospital network',
    status: 'attention', progress: 50, overdue: 1, next: { label: 'Facilities', owner: 'Meghna Pillai' },
    golive: '2026-12-21', conflict: false, lead: 'Meghna Pillai', started: '2026-10-29',
    stages: [['done'], ['overdue', 50], ['done'], ['after'], ['todo'], ['locked']],
    slug: 'aarogya', sugg: ['aarogya', 'arhn', 'aarogya-gujarat'], legal: 'Aarogya Rural Health Trust', entity: 'trust',
    cin: 'E/12345/AHMEDABAD', addr1: 'Near Civil Hospital, Asarwa', addr2: '', pin: '380060', city: 'Ahmedabad', state: 'Gujarat',
    pan: 'AALTA3305E', gstin: '24AALTA3305E1Z9', domain: 'aarogyanetwork.org', fac: ['Mehsana', 'Palanpur', 'Himmatnagar'], ce: 'GJ/MSN/CE/2021/0102',
    ppl: { c: [['Bhavesh Chaudhary', 'Programme Director', '+91 94270 XXXXX'], ['Kokila Parmar', 'Finance Officer', '+91 98980 XXXXX']], a: [['Hiren Solanki', 'IT Officer'], ['Dr Asha Vyas', 'Medical Coordinator']] }
  },
  {
    id: 'PRV-10055', name: 'Lotus Eye Care', type: 'Eye hospital', orgType: 'Single-speciality hospital',
    status: 'ontrack', progress: 6, overdue: 0, next: { label: 'Organisation', owner: 'Rohan Das' },
    golive: '2027-01-14', conflict: false, lead: 'Rohan Das', started: '2026-11-30',
    stages: [['progress', 30], ['todo'], ['todo'], ['after'], ['todo'], ['locked']],
    slug: 'lotus-eye', sugg: ['lotus-eye', 'lotuseyecare', 'lotus-eye-bengaluru'], legal: 'Lotus Eye Care LLP', entity: 'llp',
    cin: 'AAB-1234', addr1: '7 Cunningham Road', addr2: 'Vasanth Nagar', pin: '560001', city: 'Bengaluru', state: 'Karnataka',
    pan: 'AAMFL9174P', gstin: '29AAMFL9174P1Z4', domain: 'lotuseyecare.in', fac: ['Bengaluru', 'Hosur'], ce: 'KA/BLR/CE/2022/4410',
    ppl: { c: [['Sanjay Iyengar', 'Founder and Chief Surgeon', '+91 98860 XXXXX'], ['Meera Krishnan', 'Finance Manager', '+91 99160 XXXXX']], a: [['Rahul Menon', 'IT Manager'], ['Kavitha Reddy', 'Hospital Administrator']] }
  }
];

/* Cities to choose from, with their state */
PH.CITIES = [['Agra', 'Uttar Pradesh'], ['Ahmedabad', 'Gujarat'], ['Amritsar', 'Punjab'], ['Anand', 'Gujarat'], ['Bardoli', 'Gujarat'], ['Bengaluru', 'Karnataka'], ['Bhavnagar', 'Gujarat'], ['Bhopal', 'Madhya Pradesh'], ['Bhubaneswar', 'Odisha'], ['Chandigarh', 'Chandigarh'], ['Chennai', 'Tamil Nadu'], ['Coimbatore', 'Tamil Nadu'], ['Dehradun', 'Uttarakhand'], ['Gandhinagar', 'Gujarat'], ['Gurugram', 'Haryana'], ['Guwahati', 'Assam'], ['Himmatnagar', 'Gujarat'], ['Hosur', 'Tamil Nadu'], ['Hubballi', 'Karnataka'], ['Hyderabad', 'Telangana'], ['Indore', 'Madhya Pradesh'], ['Jaipur', 'Rajasthan'], ['Jamnagar', 'Gujarat'], ['Jodhpur', 'Rajasthan'], ['Kanpur', 'Uttar Pradesh'], ['Kochi', 'Kerala'], ['Kolkata', 'West Bengal'], ['Lucknow', 'Uttar Pradesh'], ['Ludhiana', 'Punjab'], ['Madurai', 'Tamil Nadu'], ['Mangaluru', 'Karnataka'], ['Mehsana', 'Gujarat'], ['Mumbai', 'Maharashtra'], ['Mysuru', 'Karnataka'], ['Nagpur', 'Maharashtra'], ['Nashik', 'Maharashtra'], ['Navsari', 'Gujarat'], ['New Delhi', 'Delhi'], ['Noida', 'Uttar Pradesh'], ['Palanpur', 'Gujarat'], ['Panaji', 'Goa'], ['Patna', 'Bihar'], ['Puducherry', 'Puducherry'], ['Pune', 'Maharashtra'], ['Raipur', 'Chhattisgarh'], ['Rajkot', 'Gujarat'], ['Ranchi', 'Jharkhand'], ['Shimla', 'Himachal Pradesh'], ['Srinagar', 'Jammu and Kashmir'], ['Surat', 'Gujarat'], ['Thane', 'Maharashtra'], ['Thiruvananthapuram', 'Kerala'], ['Vadodara', 'Gujarat'], ['Varanasi', 'Uttar Pradesh'], ['Vijayawada', 'Andhra Pradesh'], ['Visakhapatnam', 'Andhra Pradesh']];

PH.newProvider = function () {
  return {
    id: 'PRV-10056', name: 'New provider', isNew: true, type: '', orgType: 'Multi-speciality hospital',
    lead: PH.ME, stages: [['progress'], ['todo'], ['todo'], ['after'], ['todo'], ['locked']],
    slug: '', sugg: null, legal: '', entity: 'pvt', cin: 'U85110GJ2026PTC123456',
    addr1: '', addr2: '', pin: '', city: '', state: '', pan: '', gstin: '', domain: 'newprovider.in',
    fac: ['Main facility'], ce: 'Pending',
    ppl: { c: [['Ravi Menon', 'Hospital Director', '+91 98000 XXXXX'], ['Anjali Bose', 'Finance Manager', '+91 98111 XXXXX']], a: [['Tarun Gill', 'IT Manager'], ['Isha Kapoor', 'Operations Head']] },
    /* What the form holds once filled in: every scenario except "Just started" uses these */
    sample: {
      name: 'Riverside Hospital', slug: 'riverside', legal: 'Riverside Hospital Private Limited',
      addr1: '12 Ring Road', addr2: 'Athwa', pin: '395007', city: 'Surat', state: 'Gujarat',
      pan: 'AAECR4567H', gstin: '24AAECR4567H1Z3', domain: 'riversidehospital.in', fac: ['Surat', 'Bardoli'], ce: 'GJ/SRT/CE/2026/0311'
    }
  };
};

PH.findProvider = function (id) {
  if (id === 'new') return PH.newProvider();
  return PH.PROVIDERS.find((p) => p.id === id) || null;
};

/* Small helpers shared by every screen */
PH.clone = (x) => JSON.parse(JSON.stringify(x));
PH.initials = (n) => String(n || '').replace(/^Dr\s+/, '').split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
PH.firstName = (n) => String(n || '').replace(/^Dr\s+/, '').split(' ')[0];
PH.fmtDate = function (iso) {
  const d = new Date(iso + 'T00:00:00');
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return days[d.getDay()] + ' ' + d.getDate() + ' ' + months[d.getMonth()];
};
PH.daysFromToday = (iso) => Math.round((new Date(iso + 'T00:00:00') - new Date(PH.TODAY + 'T00:00:00')) / 86400000);
