import { useMemo } from 'react'
import EventList from './EventList'
import EditForm from './EditForm'
import { parseDate } from '../lib/dates'
import './Sidebar.css'

export default function Sidebar({ collapsed, onToggle, selectedDate, events, onSave, onDelete, onSelectDate, onClose }) {
  const selectedEvent = useMemo(() => {
    if (!selectedDate) return null
    return events.find(e => e.date === selectedDate) ?? null
  }, [selectedDate, events])

  const handleSelectEvent = (event) => {
    onSelectDate(event.date)
  }

  return (
    <div className="sidebar">
      <button className="sidebar-toggle" onClick={onToggle} title={collapsed ? 'expand' : 'collapse'}>
        {collapsed ? '›' : '‹'}
      </button>
      <div className="sidebar-content">
        {selectedDate ? (
          <EditForm
            date={selectedDate}
            event={selectedEvent}
            onSave={onSave}
            onDelete={onDelete}
            onClose={onClose}
          />
        ) : (
          <EventList events={events} onSelectEvent={handleSelectEvent} />
        )}
      </div>
    </div>
  )
}
