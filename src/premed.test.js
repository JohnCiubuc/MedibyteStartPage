import test from 'node:test'
import assert from 'node:assert/strict'
import { REGIMENS, schedule } from './premed.js'

const [oral, iv] = REGIMENS.adult

test('dose times from the scan time, across midnight', () => {
  const { doses } = schedule(oral, { scan: new Date('2026-12-30T10:00') })
  assert.deepEqual(doses, [new Date('2026-12-29T21:00'), new Date('2026-12-30T03:00'), new Date('2026-12-30T09:00')])
})

test('scan time from the first dose', () => {
  assert.deepEqual(schedule(oral, { firstDose: new Date('2026-12-29T20:00') }).scan, new Date('2026-12-30T09:00'))
  assert.deepEqual(schedule(iv, { firstDose: new Date('2026-12-29T20:00') }).scan, new Date('2026-12-30T01:00'))
})

test('regimens list doses in the order given', () => {
  for (const r of [...REGIMENS.adult, ...REGIMENS.child]) {
    const hours = r.doses.map((d) => d.before)
    assert.deepEqual(hours, [...hours].sort((a, b) => b - a))
  }
})
