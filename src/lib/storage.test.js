import { vi, describe, it, expect, beforeEach } from 'vitest'

// In-memory store — same object reference so the hoisted mock factory can close over it
const store = {}

vi.mock('./supabase', () => ({
  supabase: {
    from: () => ({
      select: () => ({
        order: () => Promise.resolve({ data: Object.values(store), error: null }),
      }),
      upsert: (event) => {
        store[event.id] = event
        return Promise.resolve({ error: null })
      },
      delete: () => ({
        eq: (_col, id) => {
          delete store[id]
          return Promise.resolve({ error: null })
        },
      }),
    }),
  },
}))

import { getEvents, saveEvent, deleteEvent, getSidebarCollapsed, setSidebarCollapsed } from './storage'

beforeEach(() => {
  Object.keys(store).forEach(k => delete store[k])
  localStorage.clear()
})

const e1 = { id: '1', date: '2026-03-15', type: 'deadline', title: 'tax',    note: '' }
const e2 = { id: '2', date: '2026-06-01', type: 'milestone', title: 'launch', note: '' }

describe('getEvents', () => {
  it('returns empty array when store is empty', async () => {
    expect(await getEvents()).toEqual([])
  })
})

describe('saveEvent', () => {
  it('inserts a new event', async () => {
    const result = await saveEvent(e1)
    expect(result).toHaveLength(1)
    expect(result[0]).toEqual(e1)
  })
  it('updates an existing event by id', async () => {
    await saveEvent(e1)
    const result = await saveEvent({ ...e1, title: 'taxes done' })
    expect(result).toHaveLength(1)
    expect(result[0].title).toBe('taxes done')
  })
  it('stores multiple events', async () => {
    await saveEvent(e1)
    await saveEvent(e2)
    expect(await getEvents()).toHaveLength(2)
  })
})

describe('deleteEvent', () => {
  it('removes an event by id', async () => {
    await saveEvent(e1)
    await saveEvent(e2)
    const result = await deleteEvent('1')
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('2')
  })
  it('does nothing for unknown id', async () => {
    await saveEvent(e1)
    expect(await deleteEvent('999')).toHaveLength(1)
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
