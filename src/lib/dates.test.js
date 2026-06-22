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
