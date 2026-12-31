/* Module catalogue: what is in the Rehab library, word for word from the old screens. */
(function () {
  const PT = 'Physiotherapy', OT = 'Occupational therapy', SW = 'Swallowing therapy', SP = 'Speech therapy';
  const P = 'Platform', KD = 'KD Hospital', KR = 'KD Rehab';

  // name, region, conditions, discipline, types, dose, video, steps, equipment, owner
  const EXERCISES = [
    ['Sit to stand', 'Lower limb', ['Knee replacement', 'Stroke'], PT, ['Strengthening', 'Functional'], '3 × 10, twice a day', '0:48', 4, ['Chair'], P],
    ['Heel raises with support', 'Lower limb', ['Ankle fracture', 'General'], PT, ['Strengthening', 'Balance'], '3 × 15, daily', '0:40', 4, ['Wall or counter'], P],
    ['Quadriceps sets', 'Knee', ['Knee replacement', 'ACL rehab'], PT, ['Isometric', 'Strengthening'], '10 × 10 s hold, 3 times a day', '0:35', 3, ['Towel'], P],
    ['Straight leg raise', 'Knee', ['Knee replacement', 'ACL rehab'], PT, ['Strengthening'], '3 × 10, twice a day', '0:42', 3, ['None'], P],
    ['McKenzie prone extensions', 'Spine', ['Low back pain'], PT, ['Range of motion', 'Stretching'], '10 × every 2 hours', '0:55', 3, ['None'], P],
    ['Pendulum swings', 'Shoulder', ['Frozen shoulder'], PT, ['Range of motion'], '2 min, 3 times a day', '0:38', 3, ['Wall or counter'], P],
    ['Wall slides', 'Shoulder', ['Frozen shoulder'], PT, ['Range of motion', 'Stretching'], '2 × 10, daily', '0:44', 3, ['Wall or counter'], P],
    ['Ankle alphabet', 'Ankle', ['Ankle fracture'], PT, ['Range of motion'], '2 rounds, 3 times a day', '0:30', 3, ['Chair'], P],
    ['Walk with quad cane', 'Balance and gait', ['Stroke', 'Parkinson’s'], PT, ['Functional', 'Balance'], '20 minutes daily', '1:05', 3, ['Quad cane'], P],
    ['Tandem stance at counter', 'Balance and gait', ['Stroke', 'Parkinson’s'], PT, ['Balance'], '3 × 30 s, daily', '0:36', 3, ['Wall or counter'], P],
    ['Putty grip and pinch', 'Hand', ['Stroke'], OT, ['Strengthening'], '5 minutes, twice a day', '0:50', 3, ['Putty'], P],
    ['Buttoning practice', 'Daily activities', ['Stroke'], OT, ['Functional'], '10 minutes daily', '1:10', 3, ['None'], P],
    ['Chin tuck swallow', 'Swallowing', ['Dysphagia'], SW, ['Functional'], 'With every sip', '0:32', 3, ['None'], P],
    ['Lip and tongue range', 'Speech', ['Stroke', 'Dysphagia'], SP, ['Range of motion'], '2 × 10, daily', '0:45', 3, ['None'], P],
    ['Diaphragmatic breathing', 'Cardiopulmonary', ['Cardiac rehab', 'General'], PT, ['Breathing'], '5 minutes, 3 times a day', '0:58', 3, ['None'], P],
    ['KD stroke arm programme, stage 1', 'Upper limb', ['Stroke'], OT, ['Functional', 'Range of motion'], '15 minutes, twice a day', '3:20', 4, ['Chair'], KD],
    ['KD knee replacement, week 2 set', 'Knee', ['Knee replacement'], PT, ['Strengthening', 'Range of motion'], 'Whole set, twice a day', '4:05', 4, ['Towel'], KD],
    ['Gym A circuit, cardiac phase II', 'Cardiopulmonary', ['Cardiac rehab'], PT, ['Strengthening', 'Functional'], '30 minutes, 3 days a week', '2:40', 4, ['Step', 'Resistance band'], KR]
  ].map(([name, region, cond, disc, type, dose, video, steps, equip, owner]) => ({
    name, sub: region + ', ' + cond.join(', '), disc, discSub: type.join(', '), third: dose,
    thirdSub: 'Video ' + video + ', ' + steps + ' steps, ' + equip.join(', '), owner, status: 'Published', region, cond, type, equip
  }));

  // name, scale, discipline, direction and MCID, when it is taken, owner
  const MEASURES = [
    ['Numeric pain rating (NPRS)', 'Scale 0–10, live picture', PT, 'Lower is better, MCID 2', 'Every session', P],
    ['Lower Extremity Functional Scale (LEFS)', 'Scale 0–80, live picture', PT, 'Higher is better, MCID 9', 'Admission, every 4 weeks, discharge', P],
    ['Oswestry Disability Index', 'Scale 0–100 %, live picture', PT, 'Lower is better, MCID 10', 'Admission, every 4 weeks, discharge', P],
    ['Berg Balance Scale', 'Scale 0–56, live picture', PT, 'Higher is better, MCID 6', 'Admission, every 2 weeks, discharge', P],
    ['10 m walk speed', 'Scale m/s, live picture', PT, 'Higher is better, MCID 0.1', 'Admission, weekly, discharge', P],
    ['Functional Independence Measure (FIM)', 'Scale 18–126, licensed, live picture', 'Any discipline', 'Higher is better, MCID 22', 'Admission, discharge', P],
    ['Barthel Index', 'Scale 0–100, live picture', OT, 'Higher is better, MCID 10', 'Admission, every 2 weeks, discharge', P],
    ['6-minute walk', 'Scale m, live picture', PT, 'Higher is better, MCID 30', 'Admission, end of phase', P],
    ['Functional Oral Intake Scale (FOIS)', 'Scale 1–7, live picture', SW, 'Higher is better, MCID 1', 'Every 2 weeks', P],
    ['KD stroke unit, discharge readiness score', 'Scale 0–20', 'Any discipline', 'Higher is better, MCID 3', 'Weekly', KD]
  ].map(([name, sub, disc, third, thirdSub, owner]) => ({ name, sub, disc, third, thirdSub, owner, status: 'Published' }));

  const SOAP = [
    ['Physiotherapy SOAP', 'Version 1.0', PT, 'Pain (0–10), Range of motion, Walking distance', P],
    ['Occupational therapy SOAP', 'Version 1.0', OT, 'Task practised, Assistance level, Grip strength, affected hand', P],
    ['Speech therapy SOAP', 'Version 1.0', SP, 'Intelligibility, Word-finding, Voice', P],
    ['Swallowing SOAP', 'Version 1.0', SW, 'Texture and liquids, Signs of aspiration, Oral intake (FOIS)', P],
    ['Psychology SOAP', 'Version 1.0', 'Psychological counselling', 'Mood (PHQ-9), Engagement, Risk screen', P],
    ['Nutrition SOAP', 'Version 1.0', 'Nutrition', 'Weight, Intake, MUST score', P],
    ['KD physiotherapy SOAP, neuro', 'Version 1.2', PT, 'BP, Berg balance, Walking distance', KD]
  ].map(([name, sub, disc, thirdSub, owner]) => ({ name, sub, disc, third: 'S, O, A, P', thirdSub, owner, status: 'Published' }));

  const IN = 'Included in package', MIN = 'usage logged in minutes';
  const ITEMS = [
    ['Theraband, medium resistance', 'roll (5.5 m)', 'Consumable', IN],
    ['Kinesiology tape 5 cm', 'roll', 'Consumable', 'Chargeable, ₹450'],
    ['Electrode pads 5 × 5 cm', 'pack of 4', 'Consumable', 'Chargeable, ₹320'],
    ['Ultrasound gel 250 ml', 'bottle', 'Consumable', IN],
    ['Single-use ice pack', 'piece', 'Consumable', IN],
    ['Parallel bars, Gym A', MIN, 'Equipment', IN],
    ['Treadmill 2, Gym A', MIN, 'Equipment', IN],
    ['TENS unit #3', MIN, 'Equipment', IN],
    ['Ultrasound unit #1', MIN, 'Equipment', IN],
    ['Robotic gait trainer', MIN, 'Equipment', IN]
  ].map(([name, sub, disc, third]) => ({ name, sub, disc, third, owner: KD, status: 'In use' }));

  const TABS = [
    { id: 'exercises', name: 'Exercises', add: 'Add exercise', rows: EXERCISES, cols: ['Exercise', 'Discipline', 'Default dose', 'Owner', 'Status'], by: [PT, OT, SW, SP], open: 'View' },
    { id: 'measures', name: 'Outcome measures', add: 'Add outcome measure', rows: MEASURES, cols: ['Measure', 'Discipline', 'Interpretation', 'Owner', 'Status'], by: [PT, 'Any discipline', OT, SW], open: 'Preview' },
    { id: 'soap', name: 'SOAP measures', add: 'Add SOAP measure set', rows: SOAP, cols: ['Template', 'Discipline', 'Objective fields', 'Owner', 'Status'], by: [PT, OT, SP, SW, 'Psychological counselling', 'Nutrition'], open: 'Preview' },
    { id: 'equipment', name: 'Equipment and consumables', add: 'Add item', rows: ITEMS, cols: ['Item', 'Type', 'Billing', 'Owner', 'Status'], by: null, open: 'Preview' }
  ];

  const FILTERS = [
    { id: 'region', name: 'Region', of: ['Lower limb', 'Knee', 'Spine', 'Shoulder', 'Ankle', 'Balance and gait', 'Hand', 'Daily activities', 'Swallowing', 'Speech', 'Cardiopulmonary', 'Upper limb'] },
    { id: 'cond', name: 'Condition', of: ['Knee replacement', 'ACL rehab', 'Low back pain', 'Stroke', 'Frozen shoulder', 'Ankle fracture', 'Cardiac rehab', 'Parkinson’s', 'Dysphagia', 'General'] },
    { id: 'type', name: 'Type', of: ['Strengthening', 'Stretching', 'Range of motion', 'Balance', 'Isometric', 'Breathing', 'Functional'] },
    { id: 'equip', name: 'Equipment', of: ['None', 'Chair', 'Resistance band', 'Towel', 'Dumbbell', 'Swiss ball', 'Step', 'Wall or counter', 'Putty', 'Quad cane'] }
  ];

  PH.MODLIB = {
    TABS, FILTERS,
    INTRO: 'The standard library every hospital starts with: exercises with videos, outcome measures, SOAP note templates per discipline, and equipment types.',
    AI: { title: 'AI-drafted treatment plans', label: 'Offer AI-drafted treatment plans to hospitals', note: 'Hospitals decide whether to switch it on. Drafts are generated in the hospital’s own region and never train any model.' },
    HISTORY: [['Rehab library 2026 published', '12 Oct 2026, PositiveHealth clinical team']]
  };
})();
