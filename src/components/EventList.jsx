import { useMemo } from 'react'
import { parseDate, getMonthIndex } from '../lib/dates'
import './EventList.css'

const TYPE_COLORS = {
  deadline:  'var(--color-deadline)',
  milestone: 'var(--color-milestone)',
  event:     'var(--color-event)',
  goal:      'var(--color-goal)',
}

function formatShortDate(dateStr) {
  const [, m, d] = dateStr.split('-')
  return `${m}/${d}`
}

function groupByMonth(events) {
  const groups = new Map()
  for (const e of events) {
    const monthIdx = getMonthIndex(parseDate(e.date))
    if (!groups.has(monthIdx)) groups.set(monthIdx, [])
    groups.get(monthIdx).push(e)
  }
  return [...groups.entries()].map(([, items]) => items)
}

export default function EventList({ events, onSelectEvent }) {
  const { upcoming, past } = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date))
    return {
      upcoming: sorted.filter(e => e.date >= today),
      past:     sorted.filter(e => e.date < today).reverse(),
    }
  }, [events])

  if (events.length === 0) {
    return <div className="event-list"><p className="event-list-empty">click a day to add an event</p></div>
  }

  const renderGroup = (group, idx) => (
    <div key={idx} className="event-month-group">
      {group.map(e => (
        <div key={e.id} className="event-item" onClick={() => onSelectEvent(e)}>
          <div className="event-dot-large" style={{ background: TYPE_COLORS[e.type] }} />
          <span className="event-date">{formatShortDate(e.date)}</span>
          <span className="event-title">{e.title}</span>
        </div>
      ))}
    </div>
  )

  return (
    <div className="event-list">
      {upcoming.length > 0 && (
        <>
          <div className="event-section-label">upcoming</div>
          {groupByMonth(upcoming).map(renderGroup)}
        </>
      )}
      {upcoming.length > 0 && past.length > 0 && <hr className="section-divider" />}
      {past.length > 0 && (
        <>
          <div className="event-section-label">past</div>
          {groupByMonth(past).map(renderGroup)}
        </>
      )}
    </div>
  )
}
