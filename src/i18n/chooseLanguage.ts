import { createContext, use } from 'react'
import type { Language } from './index.ts'

export const ChooseLanguage = createContext<(language: Language) => void>(
  () => {},
)

export const useChooseLanguage = () => use(ChooseLanguage)
