import handler from '@tanstack/react-start/server-entry'
import { runHourlyJob } from './lib/hourlyJob.server'

export default {
    fetch: (request) => handler.fetch(request),
    scheduled: runHourlyJob,
} satisfies ExportedHandler<Env>
