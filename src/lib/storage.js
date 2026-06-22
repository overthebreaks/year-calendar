const EVENTS_KEY = 'year-calendar-events'
const SIDEBAR_KEY = 'year-calendar-sidebar-collapsed'

export function getEvents() {
  try {
    return JSON.parse(localStorage.getItem(EVENTS_KEY)) ?? []
  } catch {
    return []
  }
}

export function saveEvent(event) {
  const events = getEvents()
  const idx = events.findIndex(e => e.id === event.id)
  if (idx >= 0) {
    events[idx] = event
  } else {
    events.push(event)
  }
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events))
  return events
}

export function deleteEvent(id) {
  const events = getEvents().filter(e => e.id !== id)
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events))
  return events
}

export function getSidebarCollapsed() {
  return localStorage.getItem(SIDEBAR_KEY) === 'true'
}

export function setSidebarCollapsed(value) {
  localStorage.setItem(SIDEBAR_KEY, String(value))
}
