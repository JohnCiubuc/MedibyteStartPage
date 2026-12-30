import test from 'node:test'
import assert from 'node:assert/strict'
import { dueHandoffs, handoffsOf, isRoleCurrent, shiftsOnNow } from './shifts.js'

const on = (iso) => shiftsOnNow(new Date(iso)).map((s) => s.label)

test('shifts on now', () => {
  assert.deepEqual(on('2026-12-29T12:00'), []) // Tuesday noon
  assert.deepEqual(on('2026-12-29T16:30'), ['TRIEVE', 'TRIAGE'])
  assert.deepEqual(on('2026-12-29T18:30'), ['TRIEVE', 'Nights'])
  assert.deepEqual(on('2026-12-29T21:30'), ['Nights'])
  assert.deepEqual(on('2026-12-30T06:59'), ['Nights'])
  assert.deepEqual(on('2026-12-30T07:00'), [])
  assert.deepEqual(on('2027-01-02T07:00'), ['Weekend day']) // Saturday
  assert.deepEqual(on('2027-01-02T18:30'), ['Nights'])
})

test('picked role lasts for that shift only', () => {
  const saved = { id: 'nights1', at: new Date('2026-12-29T18:30').getTime() }
  assert.equal(isRoleCurrent(saved, new Date('2026-12-30T06:59')), true)
  assert.equal(isRoleCurrent(saved, new Date('2026-12-30T07:00')), false) // shift over
  assert.equal(isRoleCurrent(saved, new Date('2026-12-30T18:30')), false) // next night
  assert.equal(isRoleCurrent(null, new Date('2026-12-29T20:00')), false)
})

test('faculty handoffs', () => {
  const evening = { name: 'ER Evening', until: '21:30' }
  const night = { name: 'ER Night', until: '04:30' }
  const handoffs = handoffsOf([
    { text: 'CT Neuro', note: 'Code strokes differ', faculty: [evening, night, { name: 'Neuro Morning', until: '07:00' }], window: { start: '18:30', end: '07:00' } },
    { text: 'Radiographs', from: 'ER', faculty: [evening, night, { name: 'ER Morning', until: '07:00' }], window: { start: '18:30', end: '07:00' } },
    // ends at 4:30, so nobody takes over then
    { text: 'Ultrasound', faculty: [evening, night, { name: 'ER Morning', until: '07:00' }], window: { start: '18:30', end: '04:30' } },
    { text: 'Assist' },
  ])
  const at430 = handoffs.find((h) => h.at === '04:30')
  assert.equal(handoffs.length, 2)
  assert.equal(at430.title, '4:30 AM: Neuro Morning + ER Morning faculty now covering')
  assert.equal(at430.body, 'Neuro Morning: CT Neuro. Code strokes differ\nER Morning: Radiographs (ER)')

  const due = (since, now) => dueHandoffs(handoffs, new Date(since), new Date(now)).map((h) => h.at)
  assert.deepEqual(due('2026-12-29T21:29:40', '2026-12-29T21:30:10'), ['21:30'])
  assert.deepEqual(due('2026-12-29T21:30:10', '2026-12-29T21:30:40'), []) // only once
  assert.deepEqual(due('2026-12-29T23:50', '2026-12-30T05:00'), ['04:30']) // away over midnight
})

test('handoffs skip patient groups that have ended', () => {
  const [handoff] = handoffsOf([{
    text: 'Radiographs',
    faculty: [{ name: 'ER Night', until: '04:30' }, { name: 'ER Morning', until: '07:00' }],
    window: { start: '18:30', end: '07:00' },
    parts: [
      { from: 'ER', window: { start: '18:30', end: '07:00' } },
      { from: 'ICU', window: { start: '18:30', end: '04:30' } },
    ],
  }])
  assert.equal(handoff.body, 'ER Morning: Radiographs (ER)')
})
