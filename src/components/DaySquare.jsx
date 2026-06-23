import { useCallback } from 'react'
import { formatDate } from '../lib/dates'
import './DaySquare.css'

const TYPE_COLORS = {
  deadline:  'var(--color-deadline)',
  milestone: 'var(--color-milestone)',
  event:     'var(--color-event)',
  goal:      'var(--color-goal)',
}

function EventDots({ events }) {
  const dots = events.slice(0, 4)
  if (!dots.length) return null

  if (dots.length === 1) {
    return (
      <div className="event-dots single">
        <div className="event-dot" style={{ background: TYPE_COLORS[dots[0].type] }} />
      </div>
    )
  }

  // Fill order: bottom-left, bottom-right, top-right, top-left
  const [bl, br, tr = null, tl = null] = dots
  const hasTopRow = !!(tr || tl)

  return (
    <div className="event-dots multi">
      {hasTopRow && (
        <div className="dot-row">
          <div className="event-dot" style={{ background: tl ? TYPE_COLORS[tl.type] : 'transparent', visibility: tl ? 'visible' : 'hidden' }} />
          <div className="event-dot" style={{ background: tr ? TYPE_COLORS[tr.type] : 'transparent' }} />
        </div>
      )}
      <div className="dot-row">
        <div className="event-dot" style={{ background: TYPE_COLORS[bl.type] }} />
        <div className="event-dot" style={{ background: TYPE_COLORS[br.type] }} />
      </div>
    </div>
  )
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
      <EventDots events={events} />
    </div>
  )
}
