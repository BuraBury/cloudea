import { answerWith } from './answers.server'
import { changeProblemStatuses, type ChangeResult } from './panelCalendar.ts'

export async function answerChange<Change>(
    change: Change | undefined,
    save: (change: Change) => Promise<ChangeResult>,
) {
    const result: ChangeResult =
        change === undefined ? { problem: 'invalidChange' } : await save(change)
    return answerWith(result, changeProblemStatuses)
}
