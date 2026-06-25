import { useState, useEffect, useCallback } from 'react'
import './EditForm.css'

const TYPES = [
  { key: 'deadline',  label: 'deadline',  color: 'var(--color-deadline)' },
  { key: 'milestone', label: 'milestone', color: 'var(--color-milestone)' },
  { key: 'event',     label: 'event',     color: 'var(--color-event)' },
  { key: 'goal',      label: 'goal',      color: 'var(--color-goal)' },
]

export default function EditForm({ date, event, onSave, onDelete, onClose }) {
  const [editDate, setEditDate] = useState(date)
  const [type, setType]        = useState(event?.type ?? 'event')
  const [title, setTitle]      = useState(event?.title ?? '')
  const [note, setNote]        = useState(event?.note ?? '')

  useEffect(() => {
    setEditDate(date)
    setType(event?.type ?? 'event')
    setTitle(event?.title ?? '')
    setNote(event?.note ?? '')
  }, [event, date])

  const handleSave = useCallback(() => {
    if (!title.trim()) return
    onSave({
      id:    event?.id ?? crypto.randomUUID(),
      date:  editDate,
      type,
      title: title.trim(),
      note:  note.trim(),
    })
  }, [editDate, event, type, title, note, onSave])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter') { e.preventDefault(); handleSave() }
    if (e.key === 'Escape') onClose()
  }, [handleSave, onClose])

  return (
    <div className="edit-form" onKeyDown={handleKeyDown}>
      <div className="date-field">
        <input
          type="date"
          className={`edit-form-date-input${!editDate ? ' date-cleared' : ''}`}
          value={editDate}
          onChange={e => setEditDate(e.target.value)}
        />
        {editDate && (
          <button className="date-clear-btn" onClick={() => setEditDate('')}>×</button>
        )}
      </div>

      <div className="type-selector">
        {TYPES.map(t => (
          <button
            key={t.key}
            className={`type-btn ${type === t.key ? 'active' : ''}`}
            style={type === t.key ? { background: t.color } : { borderColor: t.color, color: t.color }}
            onClick={() => setType(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <input
        autoFocus
        placeholder="title"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />

      <textarea
        rows={2}
        placeholder="note (optional)"
        value={note}
        onChange={e => setNote(e.target.value)}
      />

      <div className="edit-form-actions">
        <button className="btn-save" onClick={handleSave}>save</button>
        {event && (
          <button className="btn-delete" onClick={() => onDelete(event.id)}>delete</button>
        )}
        <button className="btn-close" onClick={onClose}>✕</button>
      </div>
    </div>
  )
}
