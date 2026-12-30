// When each ER resident shift runs. Role ids match `roles` in ResponsibilitiesOverview.vue.
// shortcut: weekday holidays count as weekdays, add a holiday list if they follow weekend shifts.
const WEEKDAYS = [1, 2, 3, 4, 5]
const WEEKENDS = [0, 6]
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6]

const SHIFTS = [
  { label: 'TRIEVE', days: WEEKDAYS, start: '16:30', end: '21:30', roles: ['trieve'] },
  { label: 'TRIAGE', days: WEEKDAYS, start: '16:30', end: '18:30', roles: ['triage'] },
  { label: 'Weekend day', days: WEEKENDS, start: '07:00', end: '18:30', roles: ['weekend1', 'weekend2', 'weekend12', 'weekend3'] },
  { label: 'Nights', days: EVERY_DAY, start: '18:30', end: '07:00', roles: ['nights1', 'nights2', 'nights12', 'nights3'] },
]

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

// Handles windows that cross midnight; start === end means all day.
export function isWithinWindow({ start, end }, date) {
  const s = toMinutes(start)
  const e = toMinutes(end)
  const n = date.getHours() * 60 + date.getMinutes()
  if (s === e) return true
  return s < e ? n >= s && n < e : n >= s || n < e
}

export const shiftsOnNow = (date) =>
  SHIFTS.filter((s) => s.days.includes(date.getDay()) && isWithinWindow(s, date))

export function formatTime(hhmm) {
  const [h, m] = hhmm.split(':')
  return `${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`
}

// Faculty changes during a role's duties, one entry per clock time.
// A change that lands exactly when the duty ends is not a handoff.
export function handoffsOf(duties) {
  const byTime = {}
  for (const d of duties) {
    d.faculty?.slice(1).forEach((next, i) => {
      const at = d.faculty[i].until
      if (at === d.window.end) return
      const [h, m] = at.split(':')
      const time = new Date(new Date().setHours(h, m, 0, 0))
      // only the patient groups still being read once this faculty takes over
      const from = d.parts ? d.parts.filter((p) => isWithinWindow(p.window, time)).map((p) => p.from).join(', ') : d.from
      const covers = ((byTime[at] ??= {})[next.name] ??= [])
      covers.push(d.text + (from ? ` (${from})` : '') + (d.note ? `. ${d.note}` : ''))
    })
  }
  return Object.entries(byTime).map(([at, faculty]) => ({
    at,
    title: `${formatTime(at)}: ${Object.keys(faculty).join(' + ')} faculty now covering`,
    body: Object.entries(faculty).map(([name, studies]) => `${name}: ${studies.join('; ')}`).join('\n'),
  }))
}

// Handoffs whose time today falls after `since` and up to `now` (both Dates)
export function dueHandoffs(handoffs, since, now) {
  return handoffs.filter(({ at }) => {
    const [h, m] = at.split(':')
    const time = new Date(now).setHours(h, m, 0, 0)
    return time > since.getTime() && time <= now.getTime()
  })
}

// The role someone picked is remembered for that shift only: it must be on right now and
// picked under 14h ago (longest shift is 12.5h), so last night's role never shows tonight.
const ROLE_KEY = 'shiftRole'
const ROLE_MAX_AGE = 14 * 60 * 60 * 1000

export const isRoleCurrent = (saved, date) =>
  !!saved &&
  date.getTime() - saved.at < ROLE_MAX_AGE &&
  shiftsOnNow(date).some((s) => s.roles.includes(saved.id))

export function saveRole(role) {
  const saved = { id: role.id, title: role.title, duties: role.duties.length, handoffs: handoffsOf(role.duties), at: Date.now() }
  try { localStorage.setItem(ROLE_KEY, JSON.stringify(saved)) } catch { /* storage blocked: just won't persist */ }
}

export function loadRole(date) {
  try {
    const saved = JSON.parse(localStorage.getItem(ROLE_KEY))
    return isRoleCurrent(saved, date) ? saved : null
  } catch {
    return null
  }
}
