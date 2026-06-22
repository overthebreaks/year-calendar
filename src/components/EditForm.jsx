import { useState, useEffect, useCallback } from 'react'
import './EditForm.css'

const TYPES = [
  { key: 'deadline',  label: 'deadline',  color: 'var(--color-deadline)' },
  { key: 'milestone', label: 'milestone', color: 'var(--color-milestone)' },
  { key: 'event',     label: 'event',     color: 'var(--color-event)' },
  { key: 'goal',      label: 'goal',      color: 'var(--color-goal)' },
]

export default function EditForm({ date, event, onSave, onDelete, onClose }) {
  const [type, setType]   = useState(event?.type ?? 'event')
  const [title, setTitle] = useState(event?.title ?? '')
  const [note, setNote]   = useState(event?.note ?? '')

  useEffect(() => {
    setType(event?.type ?? 'event')
    setTitle(event?.title ?? '')
    setNote(event?.note ?? '')
  }, [event, date])

  const handleSave = useCallback(() => {
    if (!title.trim()) return
    onSave({
      id:    event?.id ?? crypto.randomUUID(),
      date,
      type,
      title: title.trim(),
      note:  note.trim(),
    })
  }, [date, event, type, title, note, onSave])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter') { e.preventDefault(); handleSave() }
    if (e.key === 'Escape') onClose()
  }, [handleSave, onClose])

  return (
    <div className="edit-form" onKeyDown={handleKeyDown}>
      <div className="edit-form-date">{date}</div>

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
        onKeyDown={handleKeyDown}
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
