import { useCallback } from 'react'
import { formatDate } from '../lib/dates'
import './DaySquare.css'

const TYPE_COLORS = {
  deadline:  'var(--color-deadline)',
  milestone: 'var(--color-milestone)',
  event:     'var(--color-event)',
  goal:      'var(--color-goal)',
}

export default function DaySquare({ date, status, events, isHoveredMonth, isSelected, onClick, onMouseEnter }) {
  const dateStr = formatDate(date)
  const handleClick = useCallback(() => onClick(dateStr), [dateStr, onClick])

  const cls = [
    'day-square',
    status,
    isHoveredMonth ? 'hovered-month' : '',
    isSelected ? 'selected' : '',
  ].filter(Boolean).join(' ')

  return (
    <div
      className={cls}
      onClick={handleClick}
      onMouseEnter={onMouseEnter}
      title={dateStr}
    >
      {events.length > 0 && (
        <div className="event-dots">
          {events.slice(0, 6).map(e => (
            <div key={e.id} className="event-dot" style={{ background: TYPE_COLORS[e.type] }} />
          ))}
        </div>
      )}
    </div>
  )
}
