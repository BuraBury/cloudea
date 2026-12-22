import { privateHeaders } from './auth.server'
import { changeProblemStatuses, type ChangeResult } from './panelCalendar.ts'

export const answerChange = (result: ChangeResult) =>
    Response.json(result, {
        status: result.problem ? changeProblemStatuses[result.problem] : 200,
        headers: privateHeaders,
    })
