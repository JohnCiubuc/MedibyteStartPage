import { ref } from 'vue'
import { dueHandoffs, loadRole } from './shifts'

// Browser notifications when faculty change during the picked shift.
// shortcut: fires only while the site is open (or on return, for changes missed while away);
// true background alerts would need a push server.
const ON_KEY = 'handoffAlerts'
const CHECKED_KEY = 'handoffCheckedAt'
const supported = 'Notification' in window

function read(key) {
  try { return localStorage.getItem(key) } catch { return null }
}
function write(key, value) {
  try { localStorage.setItem(key, value) } catch { /* storage blocked: lasts until reload */ }
}

export const alertsOn = ref(supported && Notification.permission === 'granted' && read(ON_KEY) === '1')
export const alertsBlocked = ref(!supported || Notification.permission === 'denied')

let checkedAt = Number(read(CHECKED_KEY)) || Date.now()

function show({ at, title, body }) {
  try {
    // same tag in several tabs collapses into one notification
    const n = new Notification(title, { body, tag: `handoff-${at}`, icon: '/favicon-32x32.png' })
    n.onclick = () => { window.focus(); window.location.hash = '#responsibilities'; n.close() }
  } catch { alertsOn.value = false; alertsBlocked.value = true /* Android Chrome refuses page notifications */ }
}

function check() {
  const now = new Date()
  const role = loadRole(now)
  if (alertsOn.value && role?.handoffs) {
    const since = new Date(Math.max(checkedAt, role.at)) // nothing from before the role was picked
    dueHandoffs(role.handoffs, since, now).forEach(show)
  }
  checkedAt = now.getTime()
  write(CHECKED_KEY, checkedAt)
}

export async function toggleAlerts() {
  if (alertsOn.value) {
    alertsOn.value = false
    write(ON_KEY, '0')
    return
  }
  const permission = await Notification.requestPermission()
  alertsBlocked.value = permission === 'denied'
  alertsOn.value = permission === 'granted'
  if (alertsOn.value) {
    checkedAt = Date.now()
    write(ON_KEY, '1')
  }
}

export function startHandoffAlerts() {
  check()
  setInterval(check, 15000)
}
