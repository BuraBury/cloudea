import { randomInt } from 'node:crypto'

const filesWithYears = [
    'free-times',
    'panel-calendar',
    'panel-visit-changes',
    'panel-visits',
    'visit-emails',
    'visit-requests',
] as const

const firstYear = 2100
const yearsPerFile = 1000
const mostYearsUsed = 200

// Files run at once in one database, so each has years of its own. The random start does the same for whole test runs.
export const randomYearFor = (file: (typeof filesWithYears)[number]) =>
    firstYear +
    filesWithYears.indexOf(file) * yearsPerFile +
    randomInt(yearsPerFile - mostYearsUsed)
