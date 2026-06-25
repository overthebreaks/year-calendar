import { vi, describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useEvents } from './useEvents'

const store = { events: [] }

vi.mock('../lib/storage', () => ({
  getEvents: () => Promise.resolve([...store.events]),
  saveEvent: (event) => {
    const idx = store.events.findIndex(e => e.id === event.id)
    if (idx >= 0) store.events[idx] = event
    else store.events.push(event)
    return Promise.resolve([...store.events])
  },
  deleteEvent: (id) => {
    store.events = store.events.filter(e => e.id !== id)
    return Promise.resolve([...store.events])
  },
}))

beforeEach(() => { store.events = [] })

const base = { id: '1', date: '2026-03-15', type: 'deadline', title: 'tax', note: '' }

describe('useEvents', () => {
  it('initializes with empty events', async () => {
    const { result } = renderHook(() => useEvents())
    await waitFor(() => expect(result.current.events).toEqual([]))
  })

  it('addEvent adds and re-renders', async () => {
    const { result } = renderHook(() => useEvents())
    await act(async () => { await result.current.addEvent(base) })
    expect(result.current.events).toHaveLength(1)
    expect(result.current.events[0]).toEqual(base)
  })

  it('updateEvent updates in place', async () => {
    const { result } = renderHook(() => useEvents())
    await act(async () => { await result.current.addEvent(base) })
    await act(async () => { await result.current.updateEvent({ ...base, title: 'done' }) })
    expect(result.current.events[0].title).toBe('done')
    expect(result.current.events).toHaveLength(1)
  })

  it('deleteEvent removes by id', async () => {
    const { result } = renderHook(() => useEvents())
    await act(async () => { await result.current.addEvent(base) })
    await act(async () => { await result.current.deleteEvent('1') })
    expect(result.current.events).toHaveLength(0)
  })
})
