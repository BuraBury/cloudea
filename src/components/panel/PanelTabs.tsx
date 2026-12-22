import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { tabId } from './panelElements.ts'

export type PanelTab = { id: string; label: string; count?: number; content: ReactNode }

type Props = { tabs: PanelTab[]; selected: string; onSelect: (id: string) => void }

export default function PanelTabs({ tabs, selected, onSelect }: Props) {
    const list = useRef<HTMLDivElement>(null)

    const moveWithArrows = (event: KeyboardEvent) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
        if (!step) return
        event.preventDefault()
        const index = tabs.findIndex(({ id }) => id === selected)
        const next = (index + step + tabs.length) % tabs.length
        onSelect(tabs[next].id)
        list.current?.querySelectorAll<HTMLElement>('[role=tab]')[next].focus()
    }

    return (
        <>
            <div
                ref={list}
                role="tablist"
                aria-label="Panel"
                onKeyDown={moveWithArrows}
                className="grid grid-cols-3 gap-1 border-b border-brown text-sm max-[22rem]:text-xs sm:text-base"
            >
                {tabs.map(({ id, label, count }) => (
                    <button
                        key={id}
                        type="button"
                        role="tab"
                        id={tabId(id)}
                        aria-controls={`panel-${id}`}
                        aria-selected={id === selected}
                        tabIndex={id === selected ? 0 : -1}
                        onClick={() => onSelect(id)}
                        className="relative -mb-px min-h-12 cursor-pointer rounded-t-md border border-brown bg-grey px-0.5 py-2 leading-tight hover:bg-grey/50 aria-selected:border-b-beige aria-selected:bg-beige aria-selected:font-medium aria-selected:after:absolute aria-selected:after:inset-x-0 aria-selected:after:-bottom-0.5 aria-selected:after:h-0.75 aria-selected:after:bg-beige"
                    >
                        {label}
                        {count ? `\u00a0(${count})` : ''}
                    </button>
                ))}
            </div>
            {tabs.map(({ id, content }) => (
                <div
                    key={id}
                    role="tabpanel"
                    id={`panel-${id}`}
                    aria-labelledby={tabId(id)}
                    hidden={id !== selected}
                    className="pt-4"
                >
                    {content}
                </div>
            ))}
        </>
    )
}
