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
