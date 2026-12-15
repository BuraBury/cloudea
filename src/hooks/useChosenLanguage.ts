import { useRouter } from '@tanstack/react-router'
import { useEffect } from 'react'
import { chosenLanguage } from '../i18n/chosenLanguage.ts'
import { languageSwitch } from '../i18n/languageSwitch.ts'
import { useLanguage } from './useLanguage.ts'

export function useChosenLanguage() {
    const router = useRouter()
    const language = useLanguage()

    useEffect(() => {
        const switchToChosen = () => {
            const chosen = chosenLanguage()
            if (chosen && chosen !== language) void router.navigate(languageSwitch(chosen))
        }
        switchToChosen()
        addEventListener('pageshow', switchToChosen)
        return () => removeEventListener('pageshow', switchToChosen)
    }, [router, language])
}
