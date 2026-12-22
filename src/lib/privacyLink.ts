import { bookingIsPublic } from '../data/links.ts'

export const isPrivacyLinkShown = () => bookingIsPublic || import.meta.env.DEV
