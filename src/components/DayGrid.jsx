import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import DaySquare from './DaySquare'
import { getAllDaysOfYear, getDayStatus, getMonthIndex, getMonthName, formatDate } from '../lib/dates'
import './DayGrid.css'

const YEAR = 2026
const DAYS = getAllDaysOfYear(YEAR)

export default function DayGrid({ events, selectedDate, onDayClick }) {
  const wrapperRef = useRef(null)
  const [gridCols, setGridCols] = useState(22)
  const [gridRows, setGridRows] = useState(17)
  const [hoveredMonth, setHoveredMonth] = useState(null)

  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const calculate = () => {
      const w = el.offsetWidth
      const h = el.offsetHeight
      const rows = Math.ceil(Math.sqrt(365 * h / w))
      const cols = Math.ceil(365 / rows)
      setGridRows(Math.max(rows, 5))
      setGridCols(Math.max(cols, 5))
    }
    calculate()
    const ro = new ResizeObserver(calculate)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const eventsByDate = useMemo(() => {
    const map = {}
    for (const e of events) {
      if (!map[e.date]) map[e.date] = []
      map[e.date].push(e)
    }
    return map
  }, [events])

  const handleMouseLeave = useCallback(() => setHoveredMonth(null), [])

  return (
    <div className="day-grid-wrapper" ref={wrapperRef} onMouseLeave={handleMouseLeave}>
      <div
        className="day-grid"
        style={{ gridTemplateColumns: `repeat(${gridCols}, 1fr)`, gridTemplateRows: `repeat(${gridRows}, 1fr)` }}
      >
        {DAYS.map((date) => {
          const dateStr = formatDate(date)
          const monthIdx = getMonthIndex(date)
          const isFirstOfMonth = date.getDate() === 1
          return (
            <DaySquare
              key={dateStr}
              date={date}
              status={getDayStatus(date)}
              events={eventsByDate[dateStr] ?? []}
              isHoveredMonth={hoveredMonth === monthIdx}
              isSelected={selectedDate === dateStr}
              monthName={isFirstOfMonth ? getMonthName(monthIdx) : null}
              onClick={onDayClick}
              onMouseEnter={() => setHoveredMonth(monthIdx)}
            />
          )
        })}
      </div>
    </div>
  )
}
