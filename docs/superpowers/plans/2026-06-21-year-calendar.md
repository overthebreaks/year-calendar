# Year Calendar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-screen 2026 year calendar as a React + Vite app with event tracking, collapsible sidebar, localStorage persistence, and Vercel deployment.

**Architecture:** `App.jsx` owns global state (events, selectedDate, sidebarCollapsed). `DayGrid` renders 365 responsive square cells that reflow to fill the viewport; month hover highlights all days of that month. `Sidebar` switches between `EventList` and `EditForm`. All localStorage access goes through `storage.js` — the only file that must change when Supabase is added later.

**Tech Stack:** React 18, Vite 5, Vitest + @testing-library/react (unit tests), Space Mono via Google Fonts, Vercel (hosting), GitHub (version control)

## Global Constraints

- Year is hardcoded to `2026`
- All UI text lowercase, `Space Mono` font throughout
- Color palette — background: `#f5f4f0`, future days: `#dddbd4`, past days: `#888880`, today ring: `#333330`, month hover tint: `#e8e6de`, primary text: `#222220`, secondary text: `#999994`, dividers: `#e0ded8`
- Event type colors — deadline: `#c0392b`, milestone: `#b8860b`, event: `#2e6b8a`, goal: `#4a7c59`
- localStorage keys: `year-calendar-events`, `year-calendar-sidebar-collapsed`
- No scrolling — everything fits in the viewport
- No TypeScript

---

## File Map

```
/Users/nb/Documents/Code Projects/year-calendar/
  index.html                        — entry HTML, Space Mono font link
  vite.config.js                    — Vite + Vitest config
  src/
    main.jsx                        — React root mount
    App.jsx                         — layout shell, global state
    test-setup.js                   — @testing-library/jest-dom import
    styles/
      index.css                     — CSS variables, reset, layout, shared element styles
    lib/
      dates.js                      — pure date helpers (no side effects)
      dates.test.js                 — Vitest tests for dates.js
      storage.js                    — all localStorage reads/writes (Supabase swap point)
      storage.test.js               — Vitest tests for storage.js
    hooks/
      useEvents.js                  — events CRUD state, syncs to storage.js
      useEvents.test.jsx            — Vitest tests for useEvents
    components/
      DayGrid.jsx                   — 365-square grid, month hover logic, resize handling
      DayGrid.css
      DaySquare.jsx                 — single day square, dots, click/hover handlers
      DaySquare.css
      Sidebar.jsx                   — collapse toggle, routes between EventList and EditForm
      Sidebar.css
      EventList.jsx                 — chronological list with month dividers
      EventList.css
      EditForm.jsx                  — add/edit form: type selector, title, note, save/delete
      EditForm.css
```

---

### Task 1: Project scaffold & tooling

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx` (shell), `src/test-setup.js`

**Interfaces:**
- Produces: working `npm run dev` (Vite dev server) and `npm run test:run` (Vitest)

- [ ] **Step 1: Initialize Vite project into the existing directory**

```bash
cd "/Users/nb/Documents/Code Projects/year-calendar"
npm create vite@latest . -- --template react
```

If prompted about a non-empty directory, choose to continue/ignore.

- [ ] **Step 2: Install dependencies**

```bash
cd "/Users/nb/Documents/Code Projects/year-calendar"
npm install
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

- [ ] **Step 3: Replace vite.config.js with Vitest config**

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.js'],
  },
})
```

- [ ] **Step 4: Create src/test-setup.js**

```js
import '@testing-library/jest-dom'
```

- [ ] **Step 5: Add test scripts to package.json**

Open `package.json` and ensure the `scripts` block contains:
```json
"test": "vitest",
"test:run": "vitest run"
```

- [ ] **Step 6: Replace index.html**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>year</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 7: Replace src/main.jsx**

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

- [ ] **Step 8: Replace src/App.jsx with a scaffold shell**

```jsx
export default function App() {
  return (
    <div style={{ fontFamily: 'Space Mono, monospace', padding: '1rem' }}>
      year calendar — scaffold ok
    </div>
  )
}
```

- [ ] **Step 9: Remove unused Vite template files**

```bash
rm -f src/App.css src/assets/react.svg public/vite.svg
```

- [ ] **Step 10: Verify dev server starts**

```bash
npm run dev
```

Expected: server starts at `http://localhost:5173`, browser shows "year calendar — scaffold ok" in Space Mono.

- [ ] **Step 11: Run tests (no tests yet)**

```bash
npm run test:run
```

Expected: "No test files found" — exit 0.

- [ ] **Step 12: Commit**

```bash
git add -A
git commit -m "scaffold: vite + react + vitest"
```

---

### Task 2: CSS design system

**Files:**
- Create: `src/styles/index.css`

**Interfaces:**
- Produces: CSS custom properties, global reset, layout classes `.app` and `.app.sidebar-collapsed`, shared element styles for `button`, `input`, `textarea`

- [ ] **Step 1: Create src/styles/index.css**

```css
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --bg:            #f5f4f0;
  --day-future:    #dddbd4;
  --day-past:      #888880;
  --day-today-ring:#333330;
  --month-hover:   #e8e6de;
  --text-primary:  #222220;
  --text-secondary:#999994;
  --divider:       #e0ded8;

  --color-deadline: #c0392b;
  --color-milestone:#b8860b;
  --color-event:    #2e6b8a;
  --color-goal:     #4a7c59;

  --sidebar-width: 280px;
  --sidebar-collapsed-width: 32px;
  --gap: 3px;

  font-family: 'Space Mono', monospace;
  font-size: 12px;
  color: var(--text-primary);
}

html, body, #root {
  height: 100%;
  width: 100%;
  overflow: hidden;
  background: var(--bg);
}

.app {
  display: grid;
  grid-template-columns: 1fr var(--sidebar-width);
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  transition: grid-template-columns 0.2s ease;
}

.app.sidebar-collapsed {
  grid-template-columns: 1fr var(--sidebar-collapsed-width);
}

button {
  font-family: 'Space Mono', monospace;
  font-size: 11px;
  cursor: pointer;
  border: 1px solid var(--divider);
  background: transparent;
  color: var(--text-primary);
  padding: 4px 10px;
  letter-spacing: 0.02em;
}

button:hover {
  background: var(--month-hover);
}

input, textarea {
  font-family: 'Space Mono', monospace;
  font-size: 12px;
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--divider);
  color: var(--text-primary);
  width: 100%;
  outline: none;
  padding: 4px 0;
}

input::placeholder, textarea::placeholder {
  color: var(--text-secondary);
}

textarea {
  resize: none;
  border: 1px solid var(--divider);
  padding: 6px;
}
```

- [ ] **Step 2: Verify in browser**

Run `npm run dev`. The page should have the warm off-white `#f5f4f0` background and "year calendar — scaffold ok" in Space Mono.

- [ ] **Step 3: Commit**

```bash
git add src/styles/index.css src/main.jsx
git commit -m "feat: css design system — tokens, reset, layout"
```

---

### Task 3: Date utilities

**Files:**
- Create: `src/lib/dates.js`
- Create: `src/lib/dates.test.js`

**Interfaces:**
- Produces:
  - `getAllDaysOfYear(year: number): Date[]` — 365 Date objects
  - `getDayStatus(date: Date): 'past' | 'today' | 'future'`
  - `formatDate(date: Date): string` — `'YYYY-MM-DD'`
  - `parseDate(str: string): Date` — from `'YYYY-MM-DD'`
  - `getMonthIndex(date: Date): number` — 0–11
  - `getMonthName(index: number): string` — `'jan'`, `'feb'`, … `'dec'`

- [ ] **Step 1: Write failing tests**

Create `src/lib/dates.test.js`:

```js
import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  getAllDaysOfYear, getDayStatus, formatDate, parseDate, getMonthIndex, getMonthName,
} from './dates'

afterEach(() => vi.useRealTimers())

describe('getAllDaysOfYear', () => {
  it('returns 365 days for 2026', () => {
    expect(getAllDaysOfYear(2026)).toHaveLength(365)
  })
  it('first day is 2026-01-01', () => {
    expect(formatDate(getAllDaysOfYear(2026)[0])).toBe('2026-01-01')
  })
  it('last day is 2026-12-31', () => {
    expect(formatDate(getAllDaysOfYear(2026)[364])).toBe('2026-12-31')
  })
})

describe('getDayStatus', () => {
  it('returns past for a date before today', () => {
    vi.setSystemTime(new Date('2026-06-15'))
    expect(getDayStatus(new Date('2026-01-01'))).toBe('past')
  })
  it('returns today for the current date', () => {
    vi.setSystemTime(new Date('2026-06-15'))
    expect(getDayStatus(new Date('2026-06-15'))).toBe('today')
  })
  it('returns future for a date after today', () => {
    vi.setSystemTime(new Date('2026-06-15'))
    expect(getDayStatus(new Date('2026-12-31'))).toBe('future')
  })
})

describe('formatDate', () => {
  it('formats as YYYY-MM-DD with zero-padding', () => {
    expect(formatDate(new Date(2026, 2, 5))).toBe('2026-03-05')
  })
})

describe('parseDate', () => {
  it('parses YYYY-MM-DD to a local Date', () => {
    const d = parseDate('2026-03-05')
    expect(d.getFullYear()).toBe(2026)
    expect(d.getMonth()).toBe(2)
    expect(d.getDate()).toBe(5)
  })
})

describe('getMonthIndex', () => {
  it('returns 0 for january', () => {
    expect(getMonthIndex(new Date(2026, 0, 15))).toBe(0)
  })
  it('returns 11 for december', () => {
    expect(getMonthIndex(new Date(2026, 11, 15))).toBe(11)
  })
})

describe('getMonthName', () => {
  it('returns lowercase abbreviations', () => {
    expect(getMonthName(0)).toBe('jan')
    expect(getMonthName(11)).toBe('dec')
    expect(getMonthName(5)).toBe('jun')
  })
})
```

- [ ] **Step 2: Run tests — verify they fail**

```bash
npm run test:run
```

Expected: FAIL — `Cannot find module './dates'`

- [ ] **Step 3: Implement src/lib/dates.js**

```js
const MONTH_NAMES = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec']

export function getAllDaysOfYear(year) {
  const days = []
  const d = new Date(year, 0, 1)
  while (d.getFullYear() === year) {
    days.push(new Date(d))
    d.setDate(d.getDate() + 1)
  }
  return days
}

export function getDayStatus(date) {
  const today = formatDate(new Date())
  const dateStr = formatDate(date)
  if (dateStr < today) return 'past'
  if (dateStr === today) return 'today'
  return 'future'
}

export function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseDate(str) {
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function getMonthIndex(date) {
  return date.getMonth()
}

export function getMonthName(index) {
  return MONTH_NAMES[index]
}
```

- [ ] **Step 4: Run tests — verify they pass**

```bash
npm run test:run
```

Expected: 9 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/dates.js src/lib/dates.test.js
git commit -m "feat: date utilities with tests"
```

---

### Task 4: Storage layer

**Files:**
- Create: `src/lib/storage.js`
- Create: `src/lib/storage.test.js`

**Interfaces:**
- Produces:
  - `getEvents(): Event[]`
  - `saveEvent(event: Event): Event[]` — upserts by `id`, returns updated array
  - `deleteEvent(id: string): Event[]` — returns updated array
  - `getSidebarCollapsed(): boolean`
  - `setSidebarCollapsed(value: boolean): void`
  - `Event` shape: `{ id: string, date: string, type: 'deadline'|'milestone'|'event'|'goal', title: string, note: string }`

- [ ] **Step 1: Write failing tests**

Create `src/lib/storage.test.js`:

```js
import { describe, it, expect, beforeEach } from 'vitest'
import { getEvents, saveEvent, deleteEvent, getSidebarCollapsed, setSidebarCollapsed } from './storage'

beforeEach(() => localStorage.clear())

const e1 = { id: '1', date: '2026-03-15', type: 'deadline', title: 'tax', note: '' }
const e2 = { id: '2', date: '2026-06-01', type: 'milestone', title: 'launch', note: '' }

describe('getEvents', () => {
  it('returns empty array when storage is empty', () => {
    expect(getEvents()).toEqual([])
  })
})

describe('saveEvent', () => {
  it('inserts a new event', () => {
    expect(saveEvent(e1)).toHaveLength(1)
    expect(saveEvent(e1)[0]).toEqual(e1)
  })
  it('updates an existing event by id', () => {
    saveEvent(e1)
    const result = saveEvent({ ...e1, title: 'taxes done' })
    expect(result).toHaveLength(1)
    expect(result[0].title).toBe('taxes done')
  })
  it('persists across reads', () => {
    saveEvent(e1)
    expect(getEvents()[0]).toEqual(e1)
  })
  it('stores multiple events', () => {
    saveEvent(e1)
    saveEvent(e2)
    expect(getEvents()).toHaveLength(2)
  })
})

describe('deleteEvent', () => {
  it('removes an event by id', () => {
    saveEvent(e1)
    saveEvent(e2)
    const result = deleteEvent('1')
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('2')
  })
  it('does nothing for unknown id', () => {
    saveEvent(e1)
    expect(deleteEvent('999')).toHaveLength(1)
  })
})

describe('getSidebarCollapsed / setSidebarCollapsed', () => {
  it('defaults to false', () => {
    expect(getSidebarCollapsed()).toBe(false)
  })
  it('persists true', () => {
    setSidebarCollapsed(true)
    expect(getSidebarCollapsed()).toBe(true)
  })
  it('can be set back to false', () => {
    setSidebarCollapsed(true)
    setSidebarCollapsed(false)
    expect(getSidebarCollapsed()).toBe(false)
  })
})
```

- [ ] **Step 2: Run tests — verify they fail**

```bash
npm run test:run
```

Expected: FAIL — `Cannot find module './storage'`

- [ ] **Step 3: Implement src/lib/storage.js**

```js
const EVENTS_KEY = 'year-calendar-events'
const SIDEBAR_KEY = 'year-calendar-sidebar-collapsed'

export function getEvents() {
  try {
    return JSON.parse(localStorage.getItem(EVENTS_KEY)) ?? []
  } catch {
    return []
  }
}

export function saveEvent(event) {
  const events = getEvents()
  const idx = events.findIndex(e => e.id === event.id)
  if (idx >= 0) {
    events[idx] = event
  } else {
    events.push(event)
  }
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events))
  return events
}

export function deleteEvent(id) {
  const events = getEvents().filter(e => e.id !== id)
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events))
  return events
}

export function getSidebarCollapsed() {
  return localStorage.getItem(SIDEBAR_KEY) === 'true'
}

export function setSidebarCollapsed(value) {
  localStorage.setItem(SIDEBAR_KEY, String(value))
}
```

- [ ] **Step 4: Run tests — verify they pass**

```bash
npm run test:run
```

Expected: all tests pass (9 from dates + 9 from storage = 18 total).

- [ ] **Step 5: Commit**

```bash
git add src/lib/storage.js src/lib/storage.test.js
git commit -m "feat: localStorage storage layer with tests"
```

---

### Task 5: useEvents hook

**Files:**
- Create: `src/hooks/useEvents.js`
- Create: `src/hooks/useEvents.test.jsx`

**Interfaces:**
- Consumes: `getEvents`, `saveEvent`, `deleteEvent` from `../lib/storage`
- Produces: `useEvents()` → `{ events: Event[], addEvent(event: Event): void, updateEvent(event: Event): void, deleteEvent(id: string): void }`

- [ ] **Step 1: Write failing tests**

Create `src/hooks/useEvents.test.jsx`:

```jsx
import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useEvents } from './useEvents'

beforeEach(() => localStorage.clear())

const base = { id: '1', date: '2026-03-15', type: 'deadline', title: 'tax', note: '' }

describe('useEvents', () => {
  it('initializes with empty events', () => {
    const { result } = renderHook(() => useEvents())
    expect(result.current.events).toEqual([])
  })

  it('addEvent adds and re-renders', () => {
    const { result } = renderHook(() => useEvents())
    act(() => result.current.addEvent(base))
    expect(result.current.events).toHaveLength(1)
    expect(result.current.events[0]).toEqual(base)
  })

  it('updateEvent updates in place', () => {
    const { result } = renderHook(() => useEvents())
    act(() => result.current.addEvent(base))
    act(() => result.current.updateEvent({ ...base, title: 'done' }))
    expect(result.current.events[0].title).toBe('done')
    expect(result.current.events).toHaveLength(1)
  })

  it('deleteEvent removes by id', () => {
    const { result } = renderHook(() => useEvents())
    act(() => result.current.addEvent(base))
    act(() => result.current.deleteEvent('1'))
    expect(result.current.events).toHaveLength(0)
  })

  it('persists to localStorage (new hook instance reads saved events)', () => {
    const { result: r1 } = renderHook(() => useEvents())
    act(() => r1.current.addEvent(base))
    const { result: r2 } = renderHook(() => useEvents())
    expect(r2.current.events).toHaveLength(1)
  })
})
```

- [ ] **Step 2: Run tests — verify they fail**

```bash
npm run test:run
```

Expected: FAIL — `Cannot find module './useEvents'`

- [ ] **Step 3: Implement src/hooks/useEvents.js**

```js
import { useState, useCallback } from 'react'
import {
  getEvents,
  saveEvent,
  deleteEvent as storageDelete,
} from '../lib/storage'

export function useEvents() {
  const [events, setEvents] = useState(() => getEvents())

  const addEvent = useCallback((event) => {
    setEvents(saveEvent(event))
  }, [])

  const updateEvent = useCallback((event) => {
    setEvents(saveEvent(event))
  }, [])

  const deleteEvent = useCallback((id) => {
    setEvents(storageDelete(id))
  }, [])

  return { events, addEvent, updateEvent, deleteEvent }
}
```

- [ ] **Step 4: Run tests — verify they pass**

```bash
npm run test:run
```

Expected: all 23 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useEvents.js src/hooks/useEvents.test.jsx
git commit -m "feat: useEvents hook with tests"
```

---

### Task 6: DaySquare + DayGrid components

**Files:**
- Create: `src/components/DaySquare.jsx`
- Create: `src/components/DaySquare.css`
- Create: `src/components/DayGrid.jsx`
- Create: `src/components/DayGrid.css`

**Interfaces:**
- Consumes: `getAllDaysOfYear`, `getDayStatus`, `getMonthIndex`, `getMonthName`, `formatDate` from `../lib/dates`
- `DayGrid` props: `{ events: Event[], selectedDate: string|null, onDayClick(dateStr: string): void }`
- `DaySquare` props: `{ date: Date, status: 'past'|'today'|'future', events: Event[], isHoveredMonth: boolean, isSelected: boolean, onClick(dateStr: string): void, onMouseEnter(): void }`
- Produces: full-viewport grid of 365 square cells that reflow on resize; hovering highlights the whole month; today has a ring; event dots appear inside squares

- [ ] **Step 1: Create src/components/DaySquare.css**

```css
.day-square {
  aspect-ratio: 1;
  position: relative;
  cursor: pointer;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 2px;
  transition: background 0.08s ease;
}

.day-square.past    { background: var(--day-past); }
.day-square.future  { background: var(--day-future); }
.day-square.today   { background: var(--day-future); box-shadow: inset 0 0 0 1.5px var(--day-today-ring); }

.day-square.hovered-month { background: var(--month-hover); }
.day-square.today.hovered-month { background: var(--month-hover); box-shadow: inset 0 0 0 1.5px var(--day-today-ring); }

.day-square.selected { outline: 1.5px solid var(--text-primary); outline-offset: -1px; }

.event-dots {
  display: flex;
  gap: 1.5px;
  flex-wrap: wrap;
  justify-content: center;
  padding: 0 2px;
}

.event-dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  flex-shrink: 0;
}
```

- [ ] **Step 2: Create src/components/DaySquare.jsx**

```jsx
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
```

- [ ] **Step 3: Create src/components/DayGrid.css**

```css
.day-grid-wrapper {
  position: relative;
  overflow: hidden;
  padding: var(--gap);
}

.day-grid {
  display: grid;
  gap: var(--gap);
  width: 100%;
  height: 100%;
  align-content: start;
}

.month-label {
  position: absolute;
  top: 10px;
  left: 14px;
  font-size: 10px;
  color: var(--text-secondary);
  pointer-events: none;
  letter-spacing: 0.08em;
  z-index: 10;
}
```

- [ ] **Step 4: Create src/components/DayGrid.jsx**

```jsx
import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import DaySquare from './DaySquare'
import { getAllDaysOfYear, getDayStatus, getMonthIndex, getMonthName, formatDate } from '../lib/dates'
import './DayGrid.css'

const YEAR = 2026
const DAYS = getAllDaysOfYear(YEAR)

export default function DayGrid({ events, selectedDate, onDayClick }) {
  const wrapperRef = useRef(null)
  const [gridCols, setGridCols] = useState(30)
  const [hoveredMonth, setHoveredMonth] = useState(null)

  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const calculate = () => {
      const w = el.offsetWidth
      const h = el.offsetHeight
      const cols = Math.round(Math.sqrt(365 * w / h))
      setGridCols(Math.max(cols, 10))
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
      {hoveredMonth !== null && (
        <div className="month-label">{getMonthName(hoveredMonth)}</div>
      )}
      <div
        className="day-grid"
        style={{ gridTemplateColumns: `repeat(${gridCols}, 1fr)` }}
      >
        {DAYS.map((date) => {
          const dateStr = formatDate(date)
          const monthIdx = getMonthIndex(date)
          return (
            <DaySquare
              key={dateStr}
              date={date}
              status={getDayStatus(date)}
              events={eventsByDate[dateStr] ?? []}
              isHoveredMonth={hoveredMonth === monthIdx}
              isSelected={selectedDate === dateStr}
              onClick={onDayClick}
              onMouseEnter={() => setHoveredMonth(monthIdx)}
            />
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Wire DayGrid into App.jsx temporarily to verify**

Replace `src/App.jsx`:

```jsx
import DayGrid from './components/DayGrid'
import { useState } from 'react'

export default function App() {
  const [selectedDate, setSelectedDate] = useState(null)
  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <DayGrid events={[]} selectedDate={selectedDate} onDayClick={setSelectedDate} />
    </div>
  )
}
```

- [ ] **Step 6: Verify in browser**

Run `npm run dev`. Expected:
- Full-screen grid of 365 squares
- Past days grey, future days lighter
- Today has a ring outline
- Hovering any square highlights all squares of that month, "jan"/"feb"/etc. label appears top-left
- Clicking a square logs nothing visible yet (no sidebar)

- [ ] **Step 7: Commit**

```bash
git add src/components/DaySquare.jsx src/components/DaySquare.css src/components/DayGrid.jsx src/components/DayGrid.css src/App.jsx
git commit -m "feat: day grid with 365 squares, month hover, responsive reflow"
```

---

### Task 7: EventList component

**Files:**
- Create: `src/components/EventList.jsx`
- Create: `src/components/EventList.css`

**Interfaces:**
- Consumes: `parseDate`, `formatDate`, `getMonthIndex` from `../lib/dates`
- Props: `{ events: Event[], onSelectEvent(event: Event): void }`
- Produces: chronological list, upcoming first then past; hairline dividers between month groups; separator between upcoming/past sections

- [ ] **Step 1: Create src/components/EventList.css**

```css
.event-list {
  overflow-y: auto;
  flex: 1;
  padding: 12px 0;
}

.event-list-empty {
  color: var(--text-secondary);
  padding: 16px;
  font-size: 11px;
}

.event-section-label {
  font-size: 10px;
  color: var(--text-secondary);
  letter-spacing: 0.08em;
  padding: 4px 16px 6px;
  text-transform: lowercase;
}

.event-month-group + .event-month-group {
  border-top: 1px solid var(--divider);
  margin-top: 4px;
  padding-top: 4px;
}

.event-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 16px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.event-item:hover {
  background: var(--month-hover);
}

.event-dot-large {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.event-date {
  color: var(--text-secondary);
  font-size: 11px;
  flex-shrink: 0;
  width: 44px;
}

.event-title {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 11px;
}

.section-divider {
  border: none;
  border-top: 1px solid var(--divider);
  margin: 8px 16px;
}
```

- [ ] **Step 2: Create src/components/EventList.jsx**

```jsx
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
```

- [ ] **Step 3: Commit**

```bash
git add src/components/EventList.jsx src/components/EventList.css
git commit -m "feat: event list with month dividers and past/upcoming sections"
```

---

### Task 8: EditForm component

**Files:**
- Create: `src/components/EditForm.jsx`
- Create: `src/components/EditForm.css`

**Interfaces:**
- Props: `{ date: string, event: Event|null, onSave(event: Event): void, onDelete(id: string): void, onClose(): void }`
- When `event` is `null`, form is in "add" mode; `id` is generated via `crypto.randomUUID()`
- Produces: type selector, title field, note textarea, save + delete buttons; keyboard: Enter saves, Escape closes

- [ ] **Step 1: Create src/components/EditForm.css**

```css
.edit-form {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  border-top: 1px solid var(--divider);
}

.edit-form-date {
  font-size: 11px;
  color: var(--text-secondary);
  letter-spacing: 0.04em;
}

.type-selector {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.type-btn {
  font-size: 10px;
  padding: 3px 8px;
  border-radius: 2px;
  letter-spacing: 0.04em;
  border: 1px solid transparent;
  color: var(--text-secondary);
  transition: all 0.1s ease;
}

.type-btn.active {
  color: #fff;
  border-color: transparent;
}

.edit-form-actions {
  display: flex;
  gap: 8px;
}

.btn-save {
  flex: 1;
}

.btn-delete {
  color: var(--color-deadline);
  border-color: var(--color-deadline);
}

.btn-close {
  color: var(--text-secondary);
}
```

- [ ] **Step 2: Create src/components/EditForm.jsx**

```jsx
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
```

- [ ] **Step 3: Commit**

```bash
git add src/components/EditForm.jsx src/components/EditForm.css
git commit -m "feat: edit form with type selector, title, note, keyboard shortcuts"
```

---

### Task 9: Sidebar component

**Files:**
- Create: `src/components/Sidebar.jsx`
- Create: `src/components/Sidebar.css`

**Interfaces:**
- Consumes: `EventList`, `EditForm`
- Props: `{ collapsed: boolean, onToggle(): void, selectedDate: string|null, events: Event[], onSave(event: Event): void, onDelete(id: string): void, onSelectDate(dateStr: string): void, onClose(): void }`
- Produces: right panel with collapse toggle; shows `EditForm` when `selectedDate` is set, `EventList` otherwise; toggle button always visible even when collapsed

- [ ] **Step 1: Create src/components/Sidebar.css**

```css
.sidebar {
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--divider);
  overflow: hidden;
  position: relative;
  background: var(--bg);
}

.sidebar-toggle {
  position: absolute;
  top: 10px;
  left: 6px;
  width: 20px;
  height: 20px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  border: none;
  color: var(--text-secondary);
  z-index: 10;
}

.sidebar-toggle:hover {
  color: var(--text-primary);
  background: var(--month-hover);
}

.sidebar-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
  padding-top: 36px;
}

.app.sidebar-collapsed .sidebar-content {
  display: none;
}
```

- [ ] **Step 2: Create src/components/Sidebar.jsx**

```jsx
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
```

- [ ] **Step 3: Commit**

```bash
git add src/components/Sidebar.jsx src/components/Sidebar.css
git commit -m "feat: sidebar with collapse toggle and list/edit routing"
```

---

### Task 10: App integration

**Files:**
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes: `DayGrid`, `Sidebar`, `useEvents`, `getSidebarCollapsed`, `setSidebarCollapsed` from their respective paths
- Produces: fully wired app — clicking a day opens the edit form, saving/deleting persists, sidebar collapses/expands

- [ ] **Step 1: Replace src/App.jsx with the full wired version**

```jsx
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
```

- [ ] **Step 2: Run all tests to confirm nothing broke**

```bash
npm run test:run
```

Expected: all 23 tests pass.

- [ ] **Step 3: Verify the full app in browser**

Run `npm run dev` and test these flows:

1. **Grid fills screen** — 365 squares, past grey, future light, today has ring
2. **Month hover** — hovering any square highlights that month's squares; month name appears top-left
3. **Add event** — click any future day → sidebar opens, type selector appears, fill title, press Enter → dot appears on day square, event appears in list
4. **Edit event** — click a day with an event → form pre-fills → change title, Save → updates in list
5. **Delete event** — click event in list → click Delete → removed from grid and list
6. **Collapse sidebar** — click `‹` → sidebar collapses, grid reflows to fill full width → click `›` → sidebar returns
7. **Persistence** — add an event, refresh page → event still there; collapse state preserved

- [ ] **Step 4: Commit**

```bash
git add src/App.jsx
git commit -m "feat: wire all components — full app integration"
```

---

### Task 11: GitHub + Vercel deployment

**Files:**
- Create: `vercel.json`

**Interfaces:**
- Produces: live URL on Vercel, GitHub repo as source of truth

- [ ] **Step 1: Create vercel.json**

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

- [ ] **Step 2: Create GitHub repository**

Go to https://github.com/new — create a public repo named `year-calendar`. Do not initialize with README.

- [ ] **Step 3: Push to GitHub**

```bash
cd "/Users/nb/Documents/Code Projects/year-calendar"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/year-calendar.git
git push -u origin main
```

Replace `YOUR_GITHUB_USERNAME` with the actual username.

- [ ] **Step 4: Deploy on Vercel**

1. Go to https://vercel.com/new
2. Import the `year-calendar` GitHub repo
3. Framework preset: **Vite**
4. Build command: `npm run build`
5. Output directory: `dist`
6. Click **Deploy**

- [ ] **Step 5: Verify the live URL**

Visit the Vercel URL. Test: add an event, reload — event persists (localStorage works on the live domain).

- [ ] **Step 6: Commit vercel.json**

```bash
git add vercel.json
git commit -m "deploy: vercel config"
git push
```

---

## Self-Review

**Spec coverage check:**
- ✅ Full-screen year grid, autoflow, 365 squares — Task 6
- ✅ Past/today/future day states — Task 6 (DaySquare)
- ✅ Month hover highlights connected region + label — Task 6 (DayGrid)
- ✅ Event types: deadline, milestone, event, goal — Tasks 8 + 7
- ✅ Colored dots on day squares — Task 6 (DaySquare)
- ✅ Sidebar: event list with month dividers + past/upcoming separator — Task 7
- ✅ Click day → edit form in sidebar — Tasks 8, 9, 10
- ✅ Add, edit, delete events — Tasks 8, 10
- ✅ Collapsible sidebar, grid reflows — Tasks 2 (CSS), 9, 10
- ✅ Collapse state persisted in localStorage — Tasks 4, 10
- ✅ Space Mono font, warm monochrome palette — Tasks 1, 2
- ✅ localStorage persistence, Supabase-ready storage layer — Tasks 4, 5
- ✅ Keyboard shortcuts (Enter to save, Escape to close) — Task 8
- ✅ Vercel deployment, GitHub versioning — Task 11
