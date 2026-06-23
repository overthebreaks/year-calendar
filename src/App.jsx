import { useState, useCallback } from 'react'
import DayGrid from './components/DayGrid'
import Sidebar from './components/Sidebar'
import { useEvents } from './hooks/useEvents'
import { getSidebarCollapsed, setSidebarCollapsed as persistCollapsed } from './lib/storage'

export default function App() {
  const { events, addEvent, updateEvent, deleteEvent } = useEvents()
  const [selectedDate, setSelectedDate] = useState(null)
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
  }, [events, addEvent, updateEvent])

  const handleDelete = useCallback((id) => {
    deleteEvent(id)
    setSelectedDate(null)
  }, [deleteEvent])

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
        events={events}
        onSave={handleSave}
        onDelete={handleDelete}
        onSelectDate={setSelectedDate}
        onClose={() => setSelectedDate(null)}
      />
    </div>
  )
}
