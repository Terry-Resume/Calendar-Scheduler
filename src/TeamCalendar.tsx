import { Fragment, useEffect, useState } from 'react'
import { subscribe } from '../studio/index'

interface Member {
  user_id: string
  display_name: string | null
  available_slots: string[]
  busy_slots: string[]
  team: string | null
  role: string | null
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const HOURS = Array.from({ length: 11 }, (_, i) => i + 8)
const hour = (h: number) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`

/** Free for the whole hour, with nothing marked busy in it. */
const isFree = (m: Member, day: number, h: number) =>
  [0, 15, 30, 45].every(q => m.available_slots.includes(`${day}-${h}-${q}`) && !m.busy_slots.includes(`${day}-${h}-${q}`))

export default function TeamCalendar() {
  const [members, setMembers] = useState<Member[] | null>(null)
  const [error, setError] = useState('')
  const [team, setTeam] = useState('all')
  const [pick, setPick] = useState({ day: 0, h: 11 })

  useEffect(() => {
    const load = () => {
      fetch('/api/team-availability')
        .then(r => r.json())
        .then(d => setMembers(d.members ?? []))
        .catch(() => setError('Team availability did not load. Reload the page.'))
    }
    load()
    const stop = ['availability', 'people'].map(name => subscribe(name, load))
    return () => stop.forEach(fn => fn())
  }, [])

  if (error) return <p role="alert">{error}</p>
  if (!members) return <p>Loading availability…</p>

  const teams = [...new Set(members.map(m => m.team).filter(Boolean) as string[])].sort()
  const shown = team === 'all' ? members : members.filter(m => m.team === team)
  const free = shown.filter(m => isFree(m, pick.day, pick.h))
  const away = shown.filter(m => !free.includes(m))

  return (
    <div className="team">
      <div className="pick" role="group" aria-label="Team">
        {['all', ...teams].map(t => (
          <button key={t} aria-pressed={team === t} onClick={() => setTeam(t)}>
            {t === 'all' ? 'Everyone' : t} <span>{t === 'all' ? members.length : members.filter(m => m.team === t).length}</span>
          </button>
        ))}
      </div>
      <div className="split">
        <div className="heat">
          <span />
          {DAYS.map(d => <b key={d}>{d}</b>)}
          {HOURS.map(h => (
            <Fragment key={h}>
              <i>{hour(h)}</i>
              {DAYS.map((d, day) => {
                const n = shown.filter(m => isFree(m, day, h)).length
                const share = n / Math.max(1, shown.length)
                return (
                  <button key={d} aria-pressed={pick.day === day && pick.h === h} aria-label={`${d} ${hour(h)}, ${n} of ${shown.length} free`} onClick={() => setPick({ day, h })}
                    style={{ background: n ? `rgba(39, 71, 201, ${(0.08 + share * 0.92).toFixed(2)})` : '#fff', color: share > 0.65 ? '#fff' : undefined }}>
                    {n || ''}
                  </button>
                )
              })}
            </Fragment>
          ))}
        </div>
        <aside aria-live="polite">
          <h2>{DAYS[pick.day]} at {hour(pick.h)}</h2>
          <p>{free.length} of {shown.length} free</p>
          {free.length > 0 && <><h3>Free</h3><ul>{free.map(m => <li key={m.user_id}>{m.display_name}<span>{m.role}</span></li>)}</ul></>}
          {away.length > 0 && <><h3>Not free</h3><p>{away.map(m => m.display_name).join(', ')}</p></>}
        </aside>
      </div>
    </div>
  )
}
