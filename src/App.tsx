import { useEffect, useState } from 'react'
import { useCollection } from '../studio/react'
import { toolUrl, uid, type Person } from '../studio/index'
import MonthCalendar from './MonthCalendar'
import ScheduleView from './ScheduleView'
import TeamCalendar from './TeamCalendar'
import { assignedTickets } from './routes'
import { me, setMe } from './me'

const PAGES = { calendar: 'Calendar', availability: 'Availability', team: 'Team', tasks: 'Tasks' } as const
type Page = keyof typeof PAGES
const readHash = (): Page => { const h = location.hash.replace(/^#\/?/, '') as Page; return h in PAGES ? h : 'calendar' }
const nice = (d: string) => new Date(`${d}T12:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

interface PersonalTask { id: string; user_id: string; title: string; completed: boolean; due_date: string | null }

function Tasks({ who }: { who: Person }) {
  useCollection('workspace')
  const [personal, save] = useCollection<PersonalTask[]>('personalTasks')
  const [title, setTitle] = useState('')
  const tickets = assignedTickets(who.id)
  const own = personal.filter(t => t.user_id === who.id)
  const today = new Date().toISOString().slice(0, 10)
  return (
    <div className="tasks">
      <section>
        <h2>From Projects</h2>
        {tickets.length === 0 && <p>No open tickets are assigned to {who.name}.</p>}
        <ul>{tickets.map(t => (
          <li key={t.id}><a href={`${toolUrl('pm')}#/${t.project_id}/board`}><b>{t.title}</b><span>{t.key}, {t.projects.name}</span></a><time className={t.due_date && t.due_date < today ? 'late' : ''}>{t.due_date ? nice(t.due_date) : 'No date'}</time></li>
        ))}</ul>
      </section>
      <section>
        <h2>Personal</h2>
        <form onSubmit={e => { e.preventDefault(); if (!title.trim()) return; save(all => [...all, { id: uid('pt'), user_id: who.id, title: title.trim(), completed: false, due_date: null }]); setTitle('') }}>
          <input aria-label="New task" placeholder="Add a task" value={title} onChange={e => setTitle(e.target.value)} /><button className="pri">Add</button>
        </form>
        <ul>{own.map(t => (
          <li key={t.id} className={t.completed ? 'done' : ''}><label><input type="checkbox" checked={t.completed} onChange={() => save(all => all.map(x => (x.id === t.id ? { ...x, completed: !x.completed } : x)))} />{t.title}</label><button aria-label={`Delete ${t.title}`} onClick={() => save(all => all.filter(x => x.id !== t.id))}>Delete</button></li>
        ))}</ul>
      </section>
    </div>
  )
}

export default function App() {
  const [page, setPage] = useState(readHash)
  const [people] = useCollection<Person[]>('people')
  const [id, setId] = useState(me)
  useEffect(() => { const on = () => setPage(readHash()); addEventListener('hashchange', on); return () => removeEventListener('hashchange', on) }, [])
  const team = people.filter(p => p.status !== 'former')
  const who = team.find(p => p.id === id) ?? team[0]
  const choose = (next: string) => { setMe(next); setId(next) }
  const first = who.name.split(' ')[0]
  const lead = {
    calendar: 'Meetings, personal events, and due dates from Projects.',
    availability: 'Drag across the grid to mark when you can meet. Suggested times use this.',
    team: 'When everyone is usually free.',
    tasks: 'Open tickets from Projects, and a private list.',
  }[page]
  return (
    <div className="cal">
      <nav aria-label="Views">
        {Object.entries(PAGES).map(([k, l]) => <a key={k} href={`#/${k}`} aria-current={page === k ? 'page' : undefined}>{l}</a>)}
        <label>Viewing as<select value={who.id} onChange={e => choose(e.target.value)}>{team.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      </nav>
      <main>
        <header><h1>{page === 'team' ? 'Team availability' : `${first}’s ${PAGES[page].toLowerCase()}`}</h1><p>{lead}</p></header>
        {page === 'calendar' && <MonthCalendar key={who.id} />}
        {page === 'availability' && <ScheduleView key={who.id} displayName={who.name} />}
        {page === 'team' && <TeamCalendar />}
        {page === 'tasks' && <Tasks who={who} />}
      </main>
    </div>
  )
}
