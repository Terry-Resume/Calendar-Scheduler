// The calendar's requests, answered from the shared studio store.
import { ApiError, gameName, read, routes, uid, write, type Person } from '../studio/index'
import { bestTimes } from './best-times.js'
import { me } from './me'

interface Availability { user_id: string; display_name: string; available_slots: string[]; busy_slots: string[]; weekly_overrides: Record<string, { available: string[]; busy: string[] }>; updated_at: string }
interface Event { id: string; user_id: string; title: string; date: string; start_hour: number | null; end_hour: number | null; created_at: string }
interface Invite { id: string; user_id: string; display_name: string; status: string }
interface Meeting { id: string; organizer_id: string; title: string; description: string | null; date: string | null; start_hour: number | null; start_minute: number; end_hour: number | null; end_minute: number; created_at: string; meeting_invites: Invite[] }
interface PersonalTask { id: string; user_id: string; title: string; completed: boolean; due_date: string | null }

const people = () => read<Person[]>('people').filter(p => p.status !== 'former')
const nameOf = (id: string) => people().find(p => p.id === id)?.name ?? 'Someone'
const inMonth = (date: string | null, month?: string) => !month || !!date?.startsWith(month)
const mine = () => read<Availability[]>('availability').find(a => a.user_id === me())
const saveMine = (patch: Partial<Availability>, note: string) => {
  const base: Availability = mine() ?? { user_id: me(), display_name: nameOf(me()), available_slots: [], busy_slots: [], weekly_overrides: {}, updated_at: '' }
  const next = { ...base, ...patch, updated_at: new Date().toISOString() }
  write<Availability[]>('availability', all => [...all.filter(a => a.user_id !== me()), next], note)
}

const PRIORITY: Record<string, string> = { P0: 'critical', P1: 'high', P2: 'medium', P3: 'low' }
/** Open tickets assigned to the person, from every project. */
export function assignedTickets(id: string) {
  const { projects } = read<{ projects: Record<string, any> }>('workspace')
  return Object.values(projects).flatMap(p => Object.values<any>(p.tickets).filter(t => t.assignee === id && t.status !== 'done').map(t => ({
    id: t.id, key: t.key, title: t.title, priority: PRIORITY[t.priority], due_date: t.due as string | null, status: t.status, project_id: p.id, projects: { name: p.name },
  }))).sort((a, b) => (a.due_date ?? '9').localeCompare(b.due_date ?? '9'))
}

routes({
  'GET /api/availability': ({ query }) => {
    const row = mine()
    const week = query.week ? row?.weekly_overrides?.[query.week] : undefined
    return { available_slots: week?.available ?? row?.available_slots ?? [], busy_slots: week?.busy ?? row?.busy_slots ?? [], has_override: !!week }
  },
  'POST /api/availability': ({ body }) => {
    const note = `${nameOf(me())} updated their availability`
    if (body.week) {
      const overrides = { ...(mine()?.weekly_overrides ?? {}) }
      if (body.clear) delete overrides[body.week]
      else overrides[body.week] = { available: body.available_slots ?? [], busy: body.busy_slots ?? [] }
      saveMine({ weekly_overrides: overrides }, note)
    } else saveMine({ available_slots: body.available_slots ?? [], busy_slots: body.busy_slots ?? [] }, note)
    return { success: true }
  },
  'GET /api/team-availability': () => ({
    members: read<Availability[]>('availability').flatMap(a => {
      const p = people().find(x => x.id === a.user_id)
      return p ? [{ user_id: a.user_id, display_name: p.name, available_slots: a.available_slots, busy_slots: a.busy_slots, team: gameName(p.team), role: p.role, team_lead_approved: /lead/i.test(p.role) }] : []
    }),
  }),
  'GET /api/members': () => ({ members: people().filter(p => p.id !== me()).map(p => ({ user_id: p.id, display_name: p.name, role: p.role })) }),
  'GET /api/best-times': ({ query }) => {
    const ids = [me(), ...(query.guests ?? '').split(',').filter(Boolean)]
    const rows = read<Availability[]>('availability')
    return { suggestions: bestTimes(ids.map(id => { const who = people().find(p => p.id === id); return { ...(rows.find(r => r.user_id === id) ?? {}), name: who?.name, timezone: who?.timezone } }), Math.max(1, Number(query.duration) || 4)) }
  },

  'GET /api/events': ({ query }) => ({ events: read<Event[]>('events').filter(e => e.user_id === me() && inMonth(e.date, query.month)) }),
  'POST /api/events': ({ body }) => {
    if (!body.title?.trim() || !body.date) throw new ApiError(400, 'An event needs a title and a date')
    const event: Event = { id: uid('evt'), user_id: me(), title: body.title.trim(), date: body.date, start_hour: body.start_hour ?? null, end_hour: body.end_hour ?? null, created_at: new Date().toISOString() }
    write<Event[]>('events', all => [...all, event])
    return { event }
  },
  'DELETE /api/events/:id': ({ params }) => { write<Event[]>('events', all => all.filter(e => e.id !== params.id)) },

  'GET /api/meetings': ({ query }) => ({
    meetings: read<Meeting[]>('meetings').filter(m => (m.organizer_id === me() || m.meeting_invites.some(i => i.user_id === me())) && inMonth(m.date, query.month)).map(m => ({ ...m, is_organizer: m.organizer_id === me() })),
  }),
  'POST /api/meetings': ({ body }) => {
    if (!body.title?.trim()) throw new ApiError(400, 'A meeting needs a title')
    const meeting: Meeting = {
      id: uid('mtg'), organizer_id: me(), title: body.title.trim(), description: body.description ?? null, date: body.date ?? null,
      start_hour: body.start_hour ?? null, start_minute: body.start_minute ?? 0, end_hour: body.end_hour ?? null, end_minute: body.end_minute ?? 0, created_at: new Date().toISOString(),
      meeting_invites: (body.invitee_ids ?? []).map((id: string) => ({ id: uid('inv'), user_id: id, display_name: nameOf(id), status: 'pending' })),
    }
    write<Meeting[]>('meetings', all => [...all, meeting], `${nameOf(me())} booked “${meeting.title}”`)
    return { meeting }
  },
  'DELETE /api/meetings/:id': ({ params }) => {
    const gone = read<Meeting[]>('meetings').find(m => m.id === params.id)
    write<Meeting[]>('meetings', all => all.filter(m => m.id !== params.id), gone && `Canceled “${gone.title}”`)
  },

  'GET /api/my-tasks': () => ({ tasks: assignedTickets(me()).filter(t => t.due_date) }),
  'GET /api/personal-tasks': () => ({ tasks: read<PersonalTask[]>('personalTasks').filter(t => t.user_id === me()) }),
})
