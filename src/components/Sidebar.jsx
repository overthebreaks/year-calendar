import { useMemo, useCallback } from 'react'
import EventList from './EventList'
import EditForm from './EditForm'
import { supabase } from '../lib/supabase'
import './Sidebar.css'

export default function Sidebar({ collapsed, onToggle, selectedDate, selectedEventId, events, onSave, onDelete, onSelectEvent, onQuickAdd, onClose }) {
  const selectedEvent = useMemo(() => {
    if (!selectedEventId) return null
    return events.find(e => e.id === selectedEventId) ?? null
  }, [selectedEventId, events])

  return (
    <div className="sidebar">
      <button className="sidebar-toggle" onClick={onToggle} title={collapsed ? 'expand' : 'collapse'}>
        {collapsed ? '›' : '‹'}
      </button>
      <div className="sidebar-content">
        {selectedDate !== null ? (
          <EditForm
            date={selectedDate}
            event={selectedEvent}
            onSave={onSave}
            onDelete={onDelete}
            onClose={onClose}
          />
        ) : (
          <EventList events={events} onSelectEvent={onSelectEvent} onQuickAdd={onQuickAdd} />
        )}
        {!collapsed && (
          <button className="signout-btn" onClick={() => supabase.auth.signOut()}>sign out</button>
        )}
      </div>
    </div>
  )
}
