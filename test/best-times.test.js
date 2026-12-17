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
