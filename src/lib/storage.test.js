import { describe, it, expect, beforeEach } from 'vitest'
import { getEvents, saveEvent, deleteEvent, getSidebarCollapsed, setSidebarCollapsed } from './storage'

beforeEach(() => {
  // Clear all localStorage items
  Object.keys(localStorage).forEach(key => localStorage.removeItem(key))
})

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
