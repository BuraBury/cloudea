import { createContext, use } from 'react'
import type { Language } from '../i18n'

export const ChooseLanguage = createContext<(language: Language) => void>(
  () => {},
)

export const useChooseLanguage = () => use(ChooseLanguage)
