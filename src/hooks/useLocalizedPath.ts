import { useLocation } from 'react-router'
import { languageOf, pathIn } from '../i18n/paths.ts'

export function useLocalizedPath(path: string) {
  const { pathname } = useLocation()
  return pathIn(languageOf(pathname), path)
}
