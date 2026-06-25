import { useState, useCallback, useEffect } from 'react'
import DayGrid from './components/DayGrid'
import Sidebar from './components/Sidebar'
import Auth from './components/Auth'
import { useEvents } from './hooks/useEvents'
import { getSidebarCollapsed, setSidebarCollapsed as persistCollapsed } from './lib/storage'
import { supabase } from './lib/supabase'

export default function App() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session))

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session)
      if (event === 'SIGNED_IN' && session) {
        // claim any events created before auth was added
        await supabase.from('events').update({ user_id: session.user.id }).is('user_id', null)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  if (session === undefined) return null
  if (!session) return <Auth />

  return <Calendar />
}

function Calendar() {
  const { events, addEvent, updateEvent, deleteEvent } = useEvents()
  const [selectedDate, setSelectedDate]   = useState(null)
  const [selectedEventId, setSelectedEventId] = useState(null)
  const [collapsed, setCollapsed] = useState(() => getSidebarCollapsed())

  const handleToggle = useCallback(() => {
    setCollapsed(prev => {
      const next = !prev
      persistCollapsed(next)
      return next
    })
  }, [])

  const handleDayClick = useCallback((dateStr) => {
    setSelectedDate(dateStr)
    setSelectedEventId(null)
    if (collapsed) { setCollapsed(false); persistCollapsed(false) }
  }, [collapsed])

  const handleSelectEvent = useCallback((event) => {
    setSelectedDate(event.date ?? '')
    setSelectedEventId(event.id)
    if (collapsed) { setCollapsed(false); persistCollapsed(false) }
  }, [collapsed])

  const handleSave = useCallback((event) => {
    const exists = events.some(e => e.id === event.id)
    if (exists) updateEvent(event)
    else addEvent(event)
    setSelectedDate(null)
    setSelectedEventId(null)
  }, [events, addEvent, updateEvent])

  const handleDelete = useCallback((id) => {
    deleteEvent(id)
    setSelectedDate(null)
    setSelectedEventId(null)
  }, [deleteEvent])

  const handleQuickAdd = useCallback(() => {
    const today = new Date().toISOString().slice(0, 10)
    setSelectedDate(today)
    setSelectedEventId(null)
    if (collapsed) { setCollapsed(false); persistCollapsed(false) }
  }, [collapsed])

  return (
    <div className={`app${collapsed ? ' sidebar-collapsed' : ''}`}>
      <DayGrid events={events} selectedDate={selectedDate} onDayClick={handleDayClick} />
      <Sidebar
        collapsed={collapsed}
        onToggle={handleToggle}
        selectedDate={selectedDate}
        selectedEventId={selectedEventId}
        events={events}
        onSave={handleSave}
        onDelete={handleDelete}
        onSelectEvent={handleSelectEvent}
        onQuickAdd={handleQuickAdd}
        onClose={() => { setSelectedDate(null); setSelectedEventId(null) }}
      />
    </div>
  )
}
