// Finds meeting times when the most people are free. Slots are keyed
// `day-hour-minute`, with Monday as day 0 and 15 minutes per slot.
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const clock = (h, m) => `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''}${h < 12 ? 'am' : 'pm'}`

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
      found.push({ day, dayName: DAYS[day], startHour, startMin, endHour, endMin, availableCount: count, totalMembers: total, label: `${DAYS[day]} ${clock(startHour, startMin)} to ${clock(endHour, endMin)}` })
    }
  }
  found.sort((a, b) => b.availableCount - a.availableCount || a.day - b.day || a.startHour - b.startHour)
  const taken = new Set()
  return found.filter(s => { const key = `${s.day}-${Math.floor(s.startHour / 2)}`; if (taken.has(key)) return false; taken.add(key); return true }).slice(0, limit)
}
