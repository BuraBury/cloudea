import { bookingIsPublic } from '../data/links.ts'

export const isBookingLinked = () => bookingIsPublic || import.meta.env.DEV
