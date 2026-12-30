// Premedication regimens from the ACR Manual on Contrast Media (2026): chapter 4 for adults,
// chapter 12 tables A and B for children. `before` = hours before contrast.
export const REGIMENS = {
  adult: [
    {
      name: 'Standard oral', length: '13 h', when: 'Outpatients, and ED or inpatients who can wait',
      doses: [
        { before: 13, drug: 'Prednisone 50 mg PO' },
        { before: 7, drug: 'Prednisone 50 mg PO' },
        { before: 1, drug: 'Prednisone 50 mg PO', plus: 'Diphenhydramine 50 mg PO, IM or IV (optional)' },
      ],
      note: "Can't take PO: hydrocortisone 200 mg IV in place of each prednisone dose.",
    },
    {
      name: 'Accelerated IV', length: '4–5 h', when: 'ED or inpatients who cannot wait 12–13 h, or an outpatient who arrived without premedication and is hard to reschedule',
      doses: [
        { before: 5, drug: 'Methylprednisolone 40 mg IV or hydrocortisone 200 mg IV' },
        { before: 1, drug: 'Repeat the steroid (every 4 h until contrast)', plus: 'Diphenhydramine 50 mg IV' },
      ],
      note: 'Methylprednisolone allergy: dexamethasone 7.5 mg IV on the same schedule.',
    },
    {
      name: 'Oral alternative', length: '12 h', when: 'Considered as effective as prednisone',
      doses: [
        { before: 12, drug: 'Methylprednisolone 32 mg PO' },
        { before: 2, drug: 'Methylprednisolone 32 mg PO' },
        { before: 1, drug: 'Diphenhydramine 50 mg (optional)' },
      ],
    },
  ],
  child: [
    {
      name: 'Standard oral', length: '13 h', when: 'Children who can wait and take PO',
      doses: [
        { before: 13, drug: 'Prednisone 0.5–0.7 mg/kg PO (max 50 mg)' },
        { before: 7, drug: 'Prednisone 0.5–0.7 mg/kg PO (max 50 mg)' },
        { before: 1, drug: 'Prednisone 0.5–0.7 mg/kg PO (max 50 mg)', plus: 'Diphenhydramine 1.25 mg/kg PO (max 50 mg)' },
      ],
    },
    {
      name: 'Urgent IV', length: '5 h', when: 'Urgent, ED, inpatient or NPO',
      doses: [
        { before: 5, drug: 'Hydrocortisone 2 mg/kg IV (max 200 mg)' },
        { before: 1, drug: 'Hydrocortisone 2 mg/kg IV (max 200 mg)', plus: 'Diphenhydramine 1 mg/kg IV, IM or PO (max 50 mg)' },
      ],
    },
  ],
}

const HOUR = 3600000

// Clock times for a regimen, from either the first dose or the scan time
export function schedule(regimen, { firstDose, scan }) {
  const lead = regimen.doses[0].before * HOUR
  const scanAt = scan ? scan.getTime() : firstDose.getTime() + lead
  return { scan: new Date(scanAt), doses: regimen.doses.map((d) => new Date(scanAt - d.before * HOUR)) }
}
