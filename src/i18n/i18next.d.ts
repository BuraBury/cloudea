import 'i18next'
import type { resources } from './index.ts'

// Makes a misspelled translation key a type error.
declare module 'i18next' {
  interface CustomTypeOptions {
    resources: (typeof resources)['pl']
  }
}
