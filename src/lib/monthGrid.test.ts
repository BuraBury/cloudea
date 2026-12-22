import { expect, it } from 'vitest'
import { dayMs } from './calendarRules.ts'
import { weeksOf } from './monthGrid.ts'

it.each([
    ['2027-02', 4, '2027-02-01', '2027-02-28'],
    ['2026-12', 5, '2026-11-30', '2027-01-03'],
    ['2027-05', 6, '2027-04-26', '2027-06-06'],
])('shows %s in %i weeks', (month, count, first, last) => {
    const weeks = weeksOf(Date.parse(month))
    expect(weeks).toHaveLength(count)
    expect(weeks[0][0]).toBe(Date.parse(first))
    expect(weeks.at(-1)!.at(-1)).toBe(Date.parse(last))
    expect(
        weeks.flat().every((day, index, days) => !index || day - days[index - 1] === dayMs),
    ).toBe(true)
})
