import { useState, useSyncExternalStore } from 'react'
import { useLanguage } from '../hooks/useLanguage.ts'
import { defaultLanguage, languages } from '../i18n/languages.ts'
import { readStorage, writeStorage } from '../lib/storage.ts'
import IconButton from './IconButton.tsx'
import LanguageLink from './LanguageLink.tsx'
import CloseIcon from './icons/CloseIcon.tsx'

const storageKey = 'german-hint-dismissed'

const prefersGerman = () =>
    navigator.languages
        .map((tag) => tag.slice(0, 2).toLowerCase())
        .find((code) => Object.hasOwn(languages, code)) === 'de'

const isWanted = () => prefersGerman() && !readStorage(storageKey)
const isWantedInPrerender = () => false
const subscribeToNothing = () => () => {}

const rememberDismissal = () => writeStorage(storageKey, 'true')

export default function GermanHint() {
    const language = useLanguage()
    const [closed, setClosed] = useState(false)
    const wanted = useSyncExternalStore(subscribeToNothing, isWanted, isWantedInPrerender)

    if (closed || !wanted || language !== defaultLanguage) return null

    return (
        <aside
            lang="de"
            className="absolute top-22 right-gutter z-10 flex items-center rounded-xs border border-brown/15 bg-beige pl-4 text-sm shadow-lg shadow-dark-brown/10 [--from:0_-0.5rem] motion-safe:animate-[drift_0.45s_ease-out]"
        >
            <LanguageLink language="de" onClick={rememberDismissal} className="text-link py-3">
                Diese Seite gibt es auch auf Deutsch
            </LanguageLink>
            <IconButton
                label="Schließen"
                icon={<CloseIcon />}
                onClick={() => {
                    rememberDismissal()
                    setClosed(true)
                }}
                className="border-none"
            />
        </aside>
    )
}
