import { describe, expect, test } from 'bun:test'
import { addDays } from './dates'
import { countsTowardScore, dayWeight, lockInScore, type ScoredHabit, WINDOW, zoneFor } from './score'
import { loggedOn, NOW, range } from './testEntries'

// Programming, an hour a day, every day of the week.
const daily: ScoredHabit = { habit: 'code', targetDays: 7, targetAmount: 60 }
const score = (habits: ScoredHabit[], entries: ReturnType<typeof loggedOn>) => lockInScore(habits, entries, NOW)

/** The days before NOW that fall on a weekday, Monday to Friday. */
function weekdays(days: number[]): number[] {
  return days.filter((daysAgo) => ![0, 6].includes(addDays(NOW, -daysAgo).getDay()))
}

describe('unlocking', () => {
  test('stays locked until 7 days have something logged', () => {
    const result = score([daily], loggedOn('code', 60, range(0, 5)))
    expect(result.score).toBeNull()
    expect(result.daysLogged).toBe(6)
    expect(result.best).toBeNull()
  })

  test('unlocks on the 7th day', () => {
    expect(score([daily], loggedOn('code', 60, range(0, 6))).score).not.toBeNull()
  })

  test('counts days, not entries', () => {
    expect(score([daily], loggedOn('code', 20, [0, 0, 0, 1, 1, 1])).daysLogged).toBe(2)
  })
})

describe('the score', () => {
  test('is 1000 for hitting every target every day', () => {
    const result = score([daily], loggedOn('code', 60, range(0, 34)))
    expect(result.score).toBe(1000)
    expect(result.consistency).toBe(1)
    expect(result.streaks).toEqual({ done: 1, of: 1 })
  })

  test("doesn't count days below the target amount toward consistency", () => {
    const result = score([daily], loggedOn('code', 10, range(0, 34)))
    expect(result.consistency).toBe(0)
    // Still logged every day, so the streak is alive.
    expect(result.streaks.done).toBe(1)
    expect(result.score).toBeLessThan(500)
  })

  test('drops after time away', () => {
    const result = score([daily], loggedOn('code', 60, range(10, 44)))
    expect(result.streaks.done).toBe(0)
    expect(result.score).toBeLessThan(500)
  })

  test('lets a 5-day target rest on weekends without losing anything', () => {
    const weekdaysOnly: ScoredHabit = { ...daily, targetDays: 5 }
    const result = score([weekdaysOnly], loggedOn('code', 60, weekdays(range(0, 34))))
    expect(result.consistency).toBe(1)
    expect(result.streaks.done).toBe(1)
    expect(result.score).toBe(1000)
  })

  test('keeps the streak going over a rest weekend', () => {
    const weekdaysOnly: ScoredHabit = { ...daily, targetDays: 5 }
    // Logged Monday to Friday up to NOW's week, then checked on the Sunday after it.
    const sunday = addDays(NOW, 4)
    const entries = loggedOn('code', 60, weekdays(range(-2, 30)))
    expect(lockInScore([weekdaysOnly], entries, sunday).streaks.done).toBe(1)
    expect(lockInScore([daily], entries, sunday).streaks.done).toBe(0)
  })

  test('averages across habits', () => {
    const spanish: ScoredHabit = { habit: 'spanish', targetDays: 7, targetAmount: 20 }
    const result = score([daily, spanish], loggedOn('code', 60, range(0, 34)))
    expect(result.consistency).toBe(0.5)
    expect(result.streaks).toEqual({ done: 1, of: 2 })
  })

  test('counts a habit started later from the day it started', () => {
    const spanish: ScoredHabit = { habit: 'spanish', targetDays: 7, targetAmount: 20 }
    const result = score([daily, spanish], [...loggedOn('code', 60, range(0, 34)), ...loggedOn('spanish', 20, range(0, 9))])
    expect(result.consistency).toBe(1)
  })

  test('is never above 1000 or below 0', () => {
    for (const days of [range(0, 6), range(0, 60), [0, 5, 9, 14, 20, 26, 29]]) {
      const value = score([daily], loggedOn('code', 60, days)).score ?? 0
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThanOrEqual(1000)
    }
  })
})

describe('change and best', () => {
  test('shows the climb over the last week', () => {
    // A slow start, then every day for the last 7.
    const result = score([daily], loggedOn('code', 60, [...range(0, 6), 10, 13, 16, 19, 22, 25, 28]))
    expect(result.change).toBeGreaterThan(0)
  })

  test('has no change until it was unlocked a week ago', () => {
    expect(score([daily], loggedOn('code', 60, range(0, 9))).change).toBeNull()
  })

  test('remembers the best score even after a drop', () => {
    const result = score([daily], loggedOn('code', 60, range(5, 40)))
    expect(result.best).toBe(1000)
    expect(result.score).toBeLessThan(1000)
  })
})

describe('helpers', () => {
  test('today counts in full and the oldest day about a quarter', () => {
    expect(dayWeight(0)).toBe(1)
    expect(dayWeight(WINDOW - 1)).toBeCloseTo(0.26)
    expect(dayWeight(5)).toBeGreaterThan(dayWeight(20))
  })

  test('leaves private stats out', () => {
    expect(countsTowardScore('code')).toBe(true)
    expect(countsTowardScore('weight')).toBe(false)
    expect(countsTowardScore('sleep')).toBe(false)
  })

  test('puts each score in the right zone', () => {
    expect(zoneFor(0).name).toBe('Off track')
    expect(zoneFor(1000).name).toBe('Elite')
  })
})
