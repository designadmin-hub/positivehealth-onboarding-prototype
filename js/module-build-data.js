/* Module catalogue: the workflow rules, fields, roles and versions, word for word from the old screens. */
(function () {
  const FIELDS = [
    { id: 'at', name: 'When', of: ['Care plan signed', 'Session signed', 'Reassessed', 'Discharge finalised'] },
    { id: 'dx', name: 'Condition group', of: ['Stroke', 'Spinal cord injury', 'Neurological (other)', 'Musculoskeletal', 'Cardiopulmonary', 'Paediatric'] },
    { id: 'risk', name: 'Fall risk', of: ['Low', 'Moderate', 'High'] },
    { id: 'out', name: 'Reassessment outcome', of: ['Continue', 'Revise', 'Hold', 'Transfer', 'Discharge'] },
    { id: 'pay', name: 'Payer', of: ['Self-pay', 'Insurance', 'Corporate'] }
  ];

  // if: [field, value] pairs that must all match
  const RULES = [
    { id: 'WF-RH-01', name: 'High fall risk, flag on the patient', if: [['at', 'Care plan signed'], ['risk', 'High']], then: 'Flag: High fall risk, two-person transfers, gait belt on', may: true, on: true },
    { id: 'WF-RH-02', name: 'Stroke, consultant review at week 2', if: [['at', 'Care plan signed'], ['dx', 'Stroke']], then: 'Task for Consultant: Review stroke progress at week 2', may: true, on: true },
    { id: 'WF-RH-03', name: 'Clinical hold, Head of Rehab approves', if: [['at', 'Reassessed'], ['out', 'Hold']], then: 'Approval from Head of Rehab: Approve the clinical hold and the restart date', may: true, on: true },
    { id: 'WF-RH-04', name: 'Discharge decided, coordinator books the follow-up', if: [['at', 'Reassessed'], ['out', 'Discharge']], then: 'Task for Rehab coordinator: Book the follow-up visit and share the home programme', may: true, on: true },
    { id: 'WF-RH-05', name: 'Insurance patient, billing updates the claim after each session', if: [['at', 'Session signed'], ['pay', 'Insurance']], then: 'Task for Billing: Add the signed session to the insurance claim', may: true, on: false }
  ];

  const PEOPLE = ['Consultant', 'Treating therapist', 'Nursing', 'Rehab coordinator', 'Head of Rehab', 'Billing'];

  const OPS = 'Live in operations: Rehab Workspace, when a care plan is signed, a session is signed, a reassessment is recorded or a discharge is finalised (flags in the patient’s precautions, tasks in My tasks, entries in the patient’s history).';

  PH.MODBUILD = {
    FIELDS, RULES, PEOPLE, OPS,
    ACTIONS: ['Create a task for', 'Ask for approval from', 'Flag'],
    ROLES: PEOPLE.map(p => [p, 'Receives the tasks, approvals and messages that rules send to ' + p.toLowerCase()]).concat([
      ['PositiveHealth platform admin', 'Builds stages, fields and rules, publishes platform versions'],
      ['Provider admin (Hospital Admin)', 'Switches rules on or off where allowed, publishes provider versions']]),
    NEEDS: [
      ['Identity and authentication', 'Sign-in for every user'],
      ['Users and roles', 'Tasks and approvals go to roles'],
      ['Notifications', 'Messages that rules send'],
      ['Audit', 'Every rule change and every rule run is traceable']],
    STAGES: ['Referred', 'Consulted', 'Assessed', 'Plan signed', 'In therapy', 'Reassessed', 'Discharged'],
    VERSIONS: [{ v: 'v1', date: 'Mon 2 Nov 2026', by: 'PositiveHealth', note: 'Starter rules' }],
    LIVE: { v: 1, at: 'Mon 2 Nov 2026, 09:00' }
  };
})();
