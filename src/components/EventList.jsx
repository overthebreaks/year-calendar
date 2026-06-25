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

export default function EventList({ events, onSelectEvent, onQuickAdd }) {
  const { dated, undated } = useMemo(() => {
    const dated   = [...events].filter(e => e.date).sort((a, b) => a.date.localeCompare(b.date))
    const undated = [...events].filter(e => !e.date).sort((a, b) => a.title.localeCompare(b.title))
    return { dated, undated }
  }, [events])

  const quickAddBtn = (
    <button className="quick-add-btn" onClick={onQuickAdd}>+ new event</button>
  )

  if (events.length === 0) {
    return <div className="event-list"><p className="event-list-empty">click a day to add an event</p>{quickAddBtn}</div>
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
      {groupByMonth(dated).map(renderGroup)}
      {undated.length > 0 && (
        <div className="undated-section">
          <div className="event-section-label">no date</div>
          {undated.map(e => (
            <div key={e.id} className="event-item" onClick={() => onSelectEvent(e)}>
              <div className="event-dot-large" style={{ background: TYPE_COLORS[e.type] }} />
              <span className="event-title">{e.title}</span>
            </div>
          ))}
        </div>
      )}
      {quickAddBtn}
    </div>
  )
}
