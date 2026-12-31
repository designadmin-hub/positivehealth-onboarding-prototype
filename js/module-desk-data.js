/* Module catalogue: the 16 front desk features and their starting settings, word for word from the old screens. */
(function () {
  const pick = (name, of, val) => ({ kind: 'pick', name, of, val });
  const num = (name, val) => ({ kind: 'num', name, val: String(val) });
  const flip = (name, val) => ({ kind: 'flip', name, val });

  const FEATURES = [
    ['queue', 'ticket', 'Queue Management System', 'Kiosk tokens with name and mobile, counter screens, waiting-area display and phone tracking. The package comes from the hospital’s plan.', [
      pick('Package, from the hospital’s plan', ['Essentials', 'Plus', 'Pro'], 'Pro'),
      pick('Queue labels', ['KD approved', 'PositiveHealth standard'], 'KD approved'),
      pick('Kiosk, display and phone colours', ['KD colours', 'PositiveHealth'], 'KD colours'),
      pick('Mobile number at the kiosk', ['Ask, allow no phone', 'Required'], 'Ask, allow no phone'),
      pick('Digital ticket by', ['SMS', 'WhatsApp', 'SMS and WhatsApp'], 'SMS'),
      pick('Kiosk languages', ['English only', 'English, ગુજરાતી, हिन्दी'], 'English, ગુજરાતી, हिन्दी'),
      pick('First stop to register', ['Registration Desk 1', 'Registration Desk 2'], 'Registration Desk 1'),
      flip('Billing before the consultant when the fee is due', true),
      pick('Day Care patients go to', ['Day Care Desk', 'Day Care Area'], 'Day Care Desk'),
      pick('Announcement wording', ['Please proceed to %s', 'Token %t, please go to %s'], 'Please proceed to %s'),
      flip('Show estimated wait to patients', true),
      flip('Spoken calls on the display', true),
      num('Flag waits longer than (minutes)', 20)]],
    ['waiting', 'list-plus', 'Waiting room queue', 'Live check-in queue with tokens, wait times, Call next and a TV display', [
      pick('TV display shows', ['Token only', 'Initials', 'Full name'], 'Initials'),
      num('Flag waits longer than (minutes)', 20)]],
    ['vitals', 'pulse', 'Nursing station vitals', 'Vitals taken at the nursing station before the doctor and carried into the consultation', [
      pick('Take vitals before', ['Doctor visits only', 'Every visit'], 'Doctor visits only'),
      num('Flag systolic BP at or above', 160),
      num('Flag SpO₂ below (%)', 94)]],
    ['reminders', 'bell', 'Automatic appointment reminders', 'Reminders go out by themselves before every session and consultation. No-replies land on the call list.', [
      pick('Send reminder', ['48 hours before', '24 hours before', '12 hours before'], '24 hours before'),
      flip('Second reminder 2 hours before', false),
      flip('No messages between 9 pm and 8 am', true),
      pick('No reply by, add to the call list', ['2 pm', '4 pm', '6 pm'], '4 pm')]],
    ['prn', 'id', 'Provisional registration (PRN)', 'Online, phone and enquiry bookings get a PRN. It becomes a UHID when the patient is registered at the desk.', [
      pick('PRN prefix', ['PRN', 'PROV', 'TMP'], 'PRN'),
      num('Archive an unconverted PRN after (days)', 90),
      flip('Check for an existing UHID before converting', true)]],
    ['direct', 'sign', 'Consultant direct plan', 'The consultant may sign a plan without therapist assessments when none are needed. Off means every plan waits for assessments.', [
      flip('Ask the consultant for a reason', true)]],
    ['moves', 'move', 'Online booking moves', 'Rules for moving an online booking to another day or time. Beyond them, cancel and book again.', [
      num('Move within (days from today)', 14),
      num('Moves allowed per booking', 2),
      pick('Same-day move, on time if done', ['30 min before', '1 hour before', '2 hours before'], '1 hour before'),
      flip('A fee paid online carries over', true)]],
    ['requests', 'chat', 'Patient requests inbox', 'Move or cancel requests from reminder replies, handled in one click', [
      flip('Offer the next free slot automatically', true),
      num('Free cancellation up to (hours before)', 12)]],
    ['noshow', 'warn', 'No-show follow-up', 'Call list for missed sessions, with outcome, rebooking and charges', [
      num('Follow up within (hours)', 24),
      flip('Apply the no-show charge from the billing rules', true)]],
    ['waitlist', 'clock', 'Waitlist', 'Queue patients for full days and offer freed slots', [
      num('Offer expires after (minutes)', 30),
      num('Waitlist entries per day', 10)]],
    ['enquiries', 'phone', 'Enquiries', 'People who call or walk in but do not book yet, with follow-up', [
      num('Follow up after (days)', 2),
      flip('Source is mandatory', true)]],
    ['closing', 'cash', 'Day closing', 'End-of-day collections by mode, counted cash and hand-over', [
      flip('A second person verifies the count', true),
      num('Allowed difference (₹)', 50)]],
    ['receipts', 'receipt', 'Receipts and refunds', 'Reprint receipts, GST invoices and refunds of unused sessions', [
      flip('Issue GST invoices', true),
      num('Refunds above (₹) need approval', 2000)]],
    ['edit', 'pen', 'Edit details and merge records', 'Change patient details with an audit trail and merge duplicates', [
      pick('Who can edit details', ['Front desk', 'Rehab admin only'], 'Front desk'),
      flip('A reason is mandatory', true)]],
    ['documents', 'page', 'Document requests', 'Report copies, certificates and summaries, from request to hand-over', [
      num('Certificate fee (₹)', 200),
      num('Ready within (working days)', 2)]],
    ['classes', 'people', 'Group class attendance', 'Roll call for group sessions, using package sessions', [
      num('Marked late after (minutes)', 10),
      num('Class size', 8)]]
  ].map(([id, icon, name, text, sets]) => ({ id, icon, name, text, sets }));

  PH.MODDESK = {
    FEATURES,
    INTRO: 'Offer front desk features to hospitals and set the defaults they start with. Each hospital switches features on and decides who may change settings.',
    HOW: 'The platform offers each feature and its defaults. The hospital admin switches it on and can lock the settings. When unlocked, the department admin can change them.',
    AT: 'KD Hospital: switched on, rehab admin can change settings'
  };
})();
