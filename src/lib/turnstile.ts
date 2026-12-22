import { siteUrl, turnstileSiteKey } from '../data/links.ts'
import type { Language } from '../i18n/languages.ts'

const scriptUrl = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
const alwaysPassingSiteKey = '1x00000000000000000000AA'
const answerTimeoutMs = 15_000
const flexibleMinWidth = 300
const visibleSpacing = 'mb-5'

type Options = {
    sitekey: string
    language: Language
    theme: 'light'
    size: 'flexible' | 'compact'
    appearance: 'interaction-only'
    retry: 'never'
    callback: (token: string) => void
    'before-interactive-callback': () => void
    'error-callback': () => void
    'timeout-callback': () => void
    'unsupported-callback': () => void
}

type Turnstile = {
    render: (box: HTMLElement, options: Options) => string | undefined
    remove: (widget: string) => void
}

declare global {
    interface Window {
        turnstile?: Turnstile
    }
}

const siteKey = () =>
    location.hostname.endsWith(new URL(siteUrl).hostname) ? turnstileSiteKey : alwaysPassingSiteKey

const loadScript = () =>
    new Promise<void>((resolve, reject) => {
        const script = document.createElement('script')
        script.src = scriptUrl
        script.onload = () => resolve()
        script.onerror = () => {
            script.remove()
            reject(new Error('Turnstile was blocked'))
        }
        document.head.appendChild(script)
    })

export async function getHumanToken(box: HTMLElement, language: Language) {
    let widget: string | undefined
    let timer: ReturnType<typeof setTimeout> | undefined
    let isOver = false

    try {
        return await new Promise<string>((resolve, reject) => {
            const fail = () => reject(new Error('Turnstile gave no token'))
            timer = setTimeout(fail, answerTimeoutMs)

            const showCheck = () => {
                if (isOver) return
                widget = window.turnstile?.render(box, {
                    sitekey: siteKey(),
                    language,
                    theme: 'light',
                    size: box.clientWidth < flexibleMinWidth ? 'compact' : 'flexible',
                    appearance: 'interaction-only',
                    retry: 'never',
                    callback: resolve,
                    'before-interactive-callback': () => {
                        clearTimeout(timer)
                        box.classList.add(visibleSpacing)
                    },
                    'error-callback': fail,
                    'timeout-callback': fail,
                    'unsupported-callback': fail,
                })
                if (!widget) fail()
            }
            const loaded = window.turnstile ? Promise.resolve() : loadScript()
            loaded.then(showCheck).catch(reject)
        })
    } catch (error) {
        console.warn(error)
    } finally {
        isOver = true
        clearTimeout(timer)
        box.classList.remove(visibleSpacing)
        if (widget) window.turnstile?.remove(widget)
    }
}
