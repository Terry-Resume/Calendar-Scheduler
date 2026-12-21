// Finds meeting times when the most people are free. Slots are keyed
// `day-hour-minute`, with Monday as day 0 and 15 minutes per slot.
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// Hours ahead of studio time (Pacific), standard time. Daylight saving shifts some
// zones by an hour for a few weeks a year; the suggestions say they use standard time.
export const ZONE_OFFSET = { PST: 0, MST: 1, CST: 2, EST: 3, GMT: 8, CET: 9 }
const WORK_START = 8, WORK_END = 18

const clock = (h, m) => `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''}${h < 12 ? 'am' : 'pm'}`

/** Guests whose local time falls outside 8am to 6pm for a meeting in studio time. */
export function offHours(people, startHour, startMin, endHour, endMin) {
  const out = []
  for (const p of people) {
    const off = ZONE_OFFSET[p.timezone] ?? 0
    if (!off) continue
    const start = (startHour + off + 24) % 24 + startMin / 60, end = (endHour + off + 24) % 24 + endMin / 60
    if (start < WORK_START || end > WORK_END || end < start) out.push({ name: p.name ?? p.display_name ?? 'A guest', zone: p.timezone, local: `${clock((startHour + off) % 24, startMin)} ${p.timezone}` })
  }
  return out
}

export function bestTimes(people, durationSlots, limit = 5) {
  const total = people.length
  const free = people.map(p => new Set(p.available_slots ?? []))
  const busy = people.map(p => new Set(p.busy_slots ?? []))
  const found = []
  for (let day = 0; day < 5; day++) {
    const keys = Array.from({ length: 60 }, (_, i) => [7 + Math.floor(i / 4), (i % 4) * 15])
    for (let i = 0; i + durationSlots <= keys.length; i += 2) {
      const span = keys.slice(i, i + durationSlots).map(([h, m]) => `${day}-${h}-${m}`)
      // Someone counts only if they are free for the whole meeting.
      const count = free.filter((slots, p) => span.every(k => slots.has(k) && !busy[p].has(k))).length
      if (!count) continue
      const [startHour, startMin] = keys[i]
      const end = startHour * 60 + startMin + durationSlots * 15
      const endHour = Math.floor(end / 60), endMin = end % 60
      const outside = offHours(people, startHour, startMin, endHour, endMin)
      found.push({ day, dayName: DAYS[day], startHour, startMin, endHour, endMin, availableCount: count, totalMembers: total, offHours: outside, label: `${DAYS[day]} ${clock(startHour, startMin)} to ${clock(endHour, endMin)}` })
    }
  }
  // Most people free first; among those, the fewest guests pulled outside their working day.
  found.sort((a, b) => b.availableCount - a.availableCount || a.offHours.length - b.offHours.length || a.day - b.day || a.startHour - b.startHour)
  const taken = new Set()
  return found.filter(s => { const key = `${s.day}-${Math.floor(s.startHour / 2)}`; if (taken.has(key)) return false; taken.add(key); return true }).slice(0, limit)
}
