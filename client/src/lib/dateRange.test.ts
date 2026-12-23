import { describe, expect, test } from 'bun:test'
import { addDays, formatShortDate } from './dates'
import { daysBetween, inRange, rangePresets, resolveRange } from './dateRange'
import { NOW } from './testEntries'

describe('daysBetween', () => {
  test('counts both the first and the last day', () => {
    expect(daysBetween(NOW, NOW)).toBe(1)
    expect(daysBetween(new Date(2025, 10, 1), new Date(2025, 10, 30))).toBe(30)
  })
})

describe('resolveRange', () => {
  test('1M is the last 30 days, ending today', () => {
    const { from, to, weeks, label } = resolveRange({ kind: 'month' }, undefined, NOW)
    expect(daysBetween(from, to)).toBe(30)
    expect(to.getDate()).toBe(17)
    expect(weeks).toBe(5)
    expect(label).toBe('Last 30 days')
  })

  test('1Y starts the day after the same date a year ago', () => {
    const { from, weeks } = resolveRange({ kind: 'year' }, undefined, NOW)
    expect(from).toEqual(new Date(2024, 11, 18))
    expect(weeks).toBe(53)
  })

  test('All goes back to the first log', () => {
    const { from, weeks } = resolveRange({ kind: 'all' }, addDays(NOW, -20), NOW)
    expect(from).toEqual(new Date(2025, 10, 27))
    expect(weeks).toBe(4)
  })

  test('All with nothing logged is just this week', () => {
    expect(resolveRange({ kind: 'all' }, undefined, NOW).weeks).toBe(1)
  })

  test('All is never more than a year of weeks', () => {
    expect(resolveRange({ kind: 'all' }, new Date(2020, 0, 1), NOW).weeks).toBe(53)
  })

  // Dates show their year only when it isn't this year, so the label is built the same way.
  test('a custom range is labelled with its dates', () => {
    const from = new Date(2025, 11, 3)
    const to = new Date(2025, 11, 9)
    expect(resolveRange({ kind: 'custom', from, to }, undefined, NOW).label).toBe(`${formatShortDate(from)} – ${formatShortDate(to)}`)
  })

  test('a custom range of one day shows that one date', () => {
    const day = new Date(2025, 11, 3)
    expect(resolveRange({ kind: 'custom', from: day, to: day }, undefined, NOW).label).toBe(formatShortDate(day))
  })
})

describe('inRange', () => {
  const range = { from: new Date(2025, 11, 1), to: new Date(2025, 11, 7) }

  test('includes all of the last day', () => {
    expect(inRange(new Date(2025, 11, 7, 23, 59), range)).toBe(true)
  })

  test('leaves out the days on either side', () => {
    expect(inRange(new Date(2025, 10, 30, 23, 59), range)).toBe(false)
    expect(inRange(new Date(2025, 11, 8), range)).toBe(false)
  })
})

describe('rangePresets', () => {
  test('Last month is all of the month before', () => {
    const lastMonth = rangePresets(NOW).find((preset) => preset.label === 'Last month')
    expect(lastMonth?.from).toEqual(new Date(2025, 10, 1))
    expect(lastMonth?.to).toEqual(new Date(2025, 10, 30))
  })
})
