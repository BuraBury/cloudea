export const privateHeaders = { 'Cache-Control': 'private, no-store' }

export const answerEmpty = (status: number) =>
    new Response(null, { status, headers: privateHeaders })

export const answerJson = (body: object, status = 200) =>
    Response.json(body, { status, headers: privateHeaders })

export const answerWith = <Problem extends string>(
    answer: { problem?: Problem },
    statuses: Record<Problem, number>,
) => answerJson(answer, answer.problem ? statuses[answer.problem] : 200)

export const readBody = async (request: Request): Promise<Record<string, unknown>> =>
    Object(await request.json().catch(() => null))

export const readTime = (input: unknown) => (typeof input === 'string' ? Date.parse(input) : NaN)
