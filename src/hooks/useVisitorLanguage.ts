import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import {
  defaultLanguage,
  preferredLanguage,
  rememberLanguage,
  savedLanguage,
  type Language,
} from '../i18n'

const subscribeToNothing = () => () => {}
const savedOrBrowserLanguage = () => preferredLanguage(navigator.languages)
const prerenderedLanguage = (): Language => defaultLanguage

export function useVisitorLanguage() {
  const preferred = useSyncExternalStore(
    subscribeToNothing,
    savedOrBrowserLanguage,
    prerenderedLanguage,
  )
  const [chosen, setChosen] = useState<Language>()

  useEffect(() => {
    const followSavedChoice = () =>
      setChosen((current) => savedLanguage() ?? current)
    window.addEventListener('pageshow', followSavedChoice)
    return () => window.removeEventListener('pageshow', followSavedChoice)
  }, [])

  const chooseLanguage = useCallback((language: Language) => {
    rememberLanguage(language)
    setChosen(language)
  }, [])

  return [chosen ?? preferred, chooseLanguage] as const
}
