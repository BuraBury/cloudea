import { pathIn } from '../i18n/paths.ts'
import { useLanguage } from './useLanguage.ts'

export const useLocalizedPath = (path: string) => pathIn(useLanguage(), path)
