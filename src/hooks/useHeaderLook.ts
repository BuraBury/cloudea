import { useEffect, useState } from 'react'

export const headerHeight = 80

const belowHeader = `-${headerHeight}px 0px 0px`
const topOfScreen = '0px 0px -95%'

const zones = {
    clear: belowHeader,
    dark: topOfScreen,
    'half-dark': topOfScreen,
}

export type HeaderLook = keyof typeof zones
export type InitialLook = 'clear-over-hero' | 'glass'

const lookOf = (area: HTMLElement) => area.dataset.headerLook as HeaderLook

export function useHeaderLook(initialLook: InitialLook) {
    const [look, setLook] = useState<HeaderLook | InitialLook>(initialLook)

    useEffect(() => {
        const areas = document.querySelectorAll<HTMLElement>('[data-header-look]')
        const areasInZone = new Set<HTMLElement>()

        const updateLook = () => {
            const area = [...areasInZone].at(-1)
            setLook(area ? lookOf(area) : 'glass')
        }

        const observers = [...areas].map((area) => {
            const observer = new IntersectionObserver(
                ([entry]) => {
                    if (entry.isIntersecting) areasInZone.add(area)
                    else areasInZone.delete(area)
                    updateLook()
                },
                { rootMargin: zones[lookOf(area)] },
            )
            observer.observe(area)
            return observer
        })
        // Without areas no observer ever reports.
        if (areas.length === 0) updateLook()

        return () => observers.forEach((observer) => observer.disconnect())
    }, [])

    return look
}
