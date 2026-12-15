import { readStorage, writeStorage } from '../lib/storage.ts'
import { languageCodes, type Language } from './languages.ts'

const storageKey = 'language'

export const chosenLanguage = () => languageCodes.find((code) => code === readStorage(storageKey))

export const chooseLanguage = (language: Language) => writeStorage(storageKey, language)
