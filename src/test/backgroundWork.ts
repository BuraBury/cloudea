const running: Promise<unknown>[] = []

export const waitUntil = (work: Promise<unknown>) => void running.push(work)

export const finishBackgroundWork = () => Promise.all(running.splice(0))
