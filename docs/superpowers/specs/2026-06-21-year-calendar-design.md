# Year Calendar — Design Spec
**Date:** 2026-06-21  
**Stack:** React + Vite, localStorage, deployed on Vercel, versioned with Git

---

## Purpose

A full-screen visual tool for the current year (2026) — part accountability tracker, part art object. Shows all 365 days as a flowing grid. Past days appear darker, future days lighter. Events, deadlines, milestones, and goals are marked as colored dots on their day squares. The aesthetic is monochrome with event colors as the only chromatic accents.

---

## Layout

Two columns filling the full viewport, no scrolling:

- **Left (~78% width):** Day grid
- **Right (~22% width):** Sidebar — event list + edit form

The sidebar is collapsible. A small toggle button (minimal, e.g. `‹` / `›` chevron) sits at the top-right of the sidebar. When collapsed, the sidebar disappears entirely and the day grid reflows to fill the full viewport — squares resize responsively to fill the new space. Toggling back restores the sidebar. Collapse state is persisted in localStorage so it survives page refresh.

### Day Grid

365 day squares in CSS `display: grid` with `grid-auto-flow: row` and `repeat(auto-fill, minmax(..., 1fr))`. Squares maintain `aspect-ratio: 1`. The column count is determined by the viewport so squares stay square and fill the available space.

No month labels are shown by default. The grid reads as a pure timeline wrapping across rows.

**Day states:**

| State | Style |
|---|---|
| Past | `#888880` fill (medium grey) |
| Future | `#dddbd4` fill (light stone) |
| Today | `#333330` ring/outline, no fill change |

**Month hover:**

When hovering any day square, JS highlights all days belonging to the same month. Since days flow continuously, the highlighted region is an irregular shape scattered across rows. A small month name label (`jan`, `feb`, etc. in lowercase) appears near the topmost highlighted square. The hover tint is `#e8e6de`.

Event dots (one per event, stacked vertically if multiple) appear inside each day square that has events.

### Sidebar

Fixed right panel. Two modes:

**List mode (default):**
- Events sorted chronologically, upcoming first then past
- Each line: `[colored dot] [date] [title]` — one-liner, no truncation
- Hairline divider (`1px`, `#e0ded8`) between month groups — no month label, just visual breathing room
- Subtle separator between past and upcoming events

**Edit mode (triggered by clicking a day or a list item):**
- Header: the selected date in `Space Mono`
- Type selector: 4 pill buttons (Deadline, Milestone, Event, Goal), each in its color
- Title input (single line)
- Note input (optional, 2-line textarea)
- Save button + Delete button (delete only shown when editing existing)
- Clicking a different day while in edit mode opens that day's form (discards unsaved changes without prompt — note field is low-stakes)
- `Escape` closes edit mode back to list
- `Enter` in title field saves

---

## Event Types

| Type | Color | Dot marker |
|---|---|---|
| Deadline | `#c0392b` dusty red | ● |
| Milestone | `#b8860b` dark gold | ◆ |
| Event | `#2e6b8a` slate blue | ● |
| Goal | `#4a7c59` muted green | ▲ |

Event colors are the only chromatic elements in the UI. Everything else is warm monochrome.

---

## Visual Design

**Color palette:**

| Role | Value |
|---|---|
| Background | `#f5f4f0` warm off-white |
| Future days | `#dddbd4` light stone |
| Past days | `#888880` medium grey |
| Today ring | `#333330` |
| Month hover tint | `#e8e6de` |
| Primary text | `#222220` |
| Secondary text | `#999994` |
| Dividers | `#e0ded8` |

**Typography:** Space Mono (Google Fonts), imported via `<link>` in `index.html`. All UI text lowercase. Font sizes minimal — day squares show no text unless hovered (tooltip or label near hover region).

---

## Data

### localStorage schema

```json
{
  "events": [
    {
      "id": "uuid-v4",
      "date": "2026-03-15",
      "type": "deadline",
      "title": "tax filing",
      "note": ""
    }
  ]
}
```

Key: `year-calendar-events`  
Sidebar collapse state: `year-calendar-sidebar-collapsed` (boolean)

### Data layer

All reads and writes go through a single `storage.js` module (`getEvents`, `saveEvent`, `deleteEvent`). This module is the only file that touches `localStorage`. Swapping in Supabase later means replacing only this file.

---

## Architecture

```
src/
  App.jsx              — layout shell, state root
  components/
    DayGrid.jsx        — 365 squares, month hover logic
    DaySquare.jsx      — single day, dot rendering, click handler
    Sidebar.jsx        — switches between list and edit mode
    EventList.jsx      — chronological list with month dividers
    EditForm.jsx       — add/edit form for a selected date
  hooks/
    useEvents.js       — CRUD operations, localStorage sync
  lib/
    storage.js         — localStorage read/write (swap point for Supabase)
    dates.js           — date helpers (day index, month membership, past/today/future)
  styles/
    index.css          — CSS variables, Space Mono import, global reset
```

---

## Keyboard & Interactions

- `Escape` — close edit form, return to list
- `Enter` (in title field) — save event
- Click day square — open edit form for that date
- Click list item — open edit form for that event's date
- Click different day while editing — switch to that day's form
- Click sidebar toggle — collapse/expand sidebar; grid reflows responsively

---

## Deployment

- Git repo in `/Users/nb/Documents/Code Projects/year-calendar`
- Deployed to Vercel (free tier) via GitHub integration
- No environment variables needed for localStorage phase
- `vite build` output served as static site

---

## Out of Scope (for now)

- Multi-year navigation
- Recurring events
- Supabase sync
- Mobile layout
- Export / print view
