// Whose calendar is open. The demo has no sign-in, so anyone on the roster can be chosen.
const KEY = 'calendar:me'
let current = 'des-001'
try { current = localStorage.getItem(KEY) ?? current } catch { /* storage blocked */ }

export const me = () => current
export function setMe(id: string) {
  current = id
  try { localStorage.setItem(KEY, id) } catch { /* storage blocked */ }
}
