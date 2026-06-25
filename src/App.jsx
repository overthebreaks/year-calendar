import { useState, useCallback } from 'react'
import DayGrid from './components/DayGrid'
import Sidebar from './components/Sidebar'
import { useEvents } from './hooks/useEvents'
import { getSidebarCollapsed, setSidebarCollapsed as persistCollapsed } from './lib/storage'

export default function App() {
  const { events, addEvent, updateEvent, deleteEvent } = useEvents()
  const [selectedDate, setSelectedDate] = useState(null)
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
    if (collapsed) {
      setCollapsed(false)
      persistCollapsed(false)
    }
  }, [collapsed])

  const handleSelectEvent = useCallback((event) => {
    setSelectedDate(event.date ?? '')
    setSelectedEventId(event.id)
    if (collapsed) {
      setCollapsed(false)
      persistCollapsed(false)
    }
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
    if (collapsed) {
      setCollapsed(false)
      persistCollapsed(false)
    }
  }, [collapsed])

  return (
    <div className={`app${collapsed ? ' sidebar-collapsed' : ''}`}>
      <DayGrid
        events={events}
        selectedDate={selectedDate}
        onDayClick={handleDayClick}
      />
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
