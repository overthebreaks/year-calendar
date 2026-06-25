import { supabase } from './supabase'

const SIDEBAR_KEY = 'year-calendar-sidebar-collapsed'

export async function getEvents() {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('date', { ascending: true, nullsFirst: true })
  if (error) { console.error('getEvents:', error); return [] }
  return data
}

export async function saveEvent(event) {
  const { error } = await supabase
    .from('events')
    .upsert(event, { onConflict: 'id' })
  if (error) console.error('saveEvent:', error)
  return getEvents()
}

export async function deleteEvent(id) {
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', id)
  if (error) console.error('deleteEvent:', error)
  return getEvents()
}

// Sidebar preference stays local — no need to sync across devices
export function getSidebarCollapsed() {
  return localStorage.getItem(SIDEBAR_KEY) === 'true'
}

export function setSidebarCollapsed(value) {
  localStorage.setItem(SIDEBAR_KEY, String(value))
}
