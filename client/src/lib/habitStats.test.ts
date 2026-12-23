import { describe, expect, test } from 'bun:test'
import { bestStreak, currentStreak, dayTotals } from './habitStats'
import { logged, loggedOn, NOW, range } from './testEntries'

describe('dayTotals', () => {
  test('adds up everything logged on the same day', () => {
    const totals = dayTotals('code', [logged('code', 30, 0), logged('code', 45, 0), logged('code', 20, 1)])
    expect([...totals.values()]).toEqual([20, 75])
  })

  test('keeps only the last weigh-in of a day for body weight', () => {
    const morning = logged('weight', 182, 0)
    const evening = logged('weight', 180, 0)
    evening.loggedAt.setHours(20)
    // Out of order on purpose: the later weigh-in wins, not the later one in the list.
    expect([...dayTotals('weight', [evening, morning]).values()]).toEqual([180])
  })
})

describe('currentStreak', () => {
  const streak = (days: number[]) => currentStreak(dayTotals('code', loggedOn('code', 30, days)), NOW)

  test('is 0 with nothing logged', () => {
    expect(streak([])).toBe(0)
  })

  test('counts today and the days before it', () => {
    expect(streak(range(0, 4))).toBe(5)
  })

  test("still counts up to yesterday when today isn't logged yet", () => {
    expect(streak(range(1, 4))).toBe(4)
  })

  test('ends after a day with nothing logged', () => {
    expect(streak([2, 3, 4])).toBe(0)
    expect(streak([0, 1, 3, 4, 5])).toBe(2)
  })

  test('counts a day once, however many times it was logged', () => {
    expect(currentStreak(dayTotals('code', [...loggedOn('code', 10, [0, 0, 0]), logged('code', 10, 1)]), NOW)).toBe(2)
  })

  test('goes back further than a week', () => {
    expect(streak(range(0, 39))).toBe(40)
  })
})

describe('bestStreak', () => {
  const best = (days: number[]) => bestStreak(dayTotals('code', loggedOn('code', 30, days)))

  test('is 0 with nothing logged', () => {
    expect(best([])).toBe(0)
  })

  test('finds the longest run, even one that has ended', () => {
    expect(best([0, 1, ...range(10, 16), 20])).toBe(7)
  })

  test('runs across the end of a month', () => {
    // December 17 back to November 25.
    expect(best(range(0, 22))).toBe(23)
  })
})
