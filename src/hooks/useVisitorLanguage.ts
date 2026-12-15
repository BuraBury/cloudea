import { useCallback, useState, useSyncExternalStore } from 'react'
import {
  defaultLanguage,
  preferredLanguage,
  rememberLanguage,
  type Language,
} from '../i18n'

const subscribeToNothing = () => () => {}
const browserLanguage = () => preferredLanguage(navigator.languages)
const prerenderedLanguage = (): Language => defaultLanguage

export function useVisitorLanguage() {
  const preferred = useSyncExternalStore(
    subscribeToNothing,
    browserLanguage,
    prerenderedLanguage,
  )
  const [chosen, setChosen] = useState<Language>()

  const chooseLanguage = useCallback((language: Language) => {
    rememberLanguage(language)
    setChosen(language)
  }, [])

  return [chosen ?? preferred, chooseLanguage] as const
}
