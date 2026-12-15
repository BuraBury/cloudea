import { useLocation } from '@tanstack/react-router'
import { languageOf } from '../i18n/paths.ts'

export const useLanguage = () => languageOf(useLocation().pathname)
