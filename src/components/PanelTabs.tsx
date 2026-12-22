import { useRef, type KeyboardEvent, type ReactNode } from 'react'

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
                className="flex justify-between gap-3 border-b border-brown/30 text-sm sm:justify-start sm:gap-10 sm:text-base"
            >
                {tabs.map(({ id, label, count }) => (
                    <button
                        key={id}
                        type="button"
                        role="tab"
                        id={`tab-${id}`}
                        aria-controls={`panel-${id}`}
                        aria-selected={id === selected}
                        tabIndex={id === selected ? 0 : -1}
                        onClick={() => onSelect(id)}
                        className="-mb-px min-h-12 cursor-pointer border-b-2 border-transparent text-left leading-snug hover:border-brown/30 aria-selected:border-brown aria-selected:font-medium"
                    >
                        {label}
                        {count ? ` (${count})` : ''}
                    </button>
                ))}
            </div>
            {tabs.map(({ id, content }) => (
                <div
                    key={id}
                    role="tabpanel"
                    id={`panel-${id}`}
                    aria-labelledby={`tab-${id}`}
                    hidden={id !== selected}
                    className="pt-4"
                >
                    {content}
                </div>
            ))}
        </>
    )
}
