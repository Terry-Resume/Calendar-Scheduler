import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bestTimes } from '../src/best-times.js'

const slots = (day, from, to) => { const out = []; for (let h = from; h < to; h++) for (const m of [0, 15, 30, 45]) out.push(`${day}-${h}-${m}`); return out }

test('prefers a time when everyone is free', () => {
  const [best] = bestTimes([{ available_slots: slots(0, 9, 12) }, { available_slots: [...slots(0, 11, 13), ...slots(1, 9, 10)] }], 4)
  assert.equal(best.availableCount, 2)
  assert.equal(best.label, 'Mon 11am to 12pm')
})
test('someone busy for part of the meeting does not count', () => {
  const [best] = bestTimes([{ available_slots: slots(2, 9, 10), busy_slots: ['2-9-30'] }, { available_slots: slots(2, 9, 10) }], 4)
  assert.equal(best.availableCount, 1)
})
test('nobody free means no suggestions', () => assert.deepEqual(bestTimes([{ available_slots: [] }], 4), []))
test('a guest in Europe is flagged when the meeting is outside their working day', () => {
  const [best] = bestTimes([{ available_slots: slots(0, 9, 12), timezone: 'PST' }, { name: 'Tomas', available_slots: slots(0, 9, 12), timezone: 'CET' }], 4)
  assert.equal(best.offHours.length, 1)
  assert.equal(best.offHours[0].local, '6pm CET')
})
test('among equally free times, the one inside everyone’s working day ranks first', () => {
  const both = [...slots(0, 7, 8), ...slots(0, 11, 12)]
  const [best] = bestTimes([{ available_slots: both, timezone: 'PST' }, { name: 'Tomas', available_slots: both, timezone: 'CET' }], 4)
  assert.equal(best.label, 'Mon 7am to 8am')
  assert.equal(best.offHours.length, 0)
})
