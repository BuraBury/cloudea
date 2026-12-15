import { useRef, useState } from 'react'
import PhotoArrows from './PhotoArrows.tsx'

type Props = {
    photos: readonly { src: string; alt: string }[]
    onOpen: (index: number) => void
}

export default function PhotoRow({ photos, onOpen }: Props) {
    const list = useRef<HTMLUListElement>(null)
    const [atStart, setAtStart] = useState(true)
    const [atEnd, setAtEnd] = useState(false)

    const updateEnds = () => {
        const { scrollLeft, scrollWidth, clientWidth } = list.current!
        setAtStart(scrollLeft <= 1)
        setAtEnd(scrollLeft >= scrollWidth - clientWidth - 1)
    }

    const move = (step: 1 | -1) => {
        const [first, second] = list.current!.children as HTMLCollectionOf<HTMLElement>
        list.current!.scrollBy({
            left: step * (second.offsetLeft - first.offsetLeft),
        })
    }

    return (
        <>
            <ul
                ref={list}
                onScroll={updateEnds}
                className="relative -my-2 flex snap-x snap-mandatory scroll-px-gutter scrollbar-none gap-5 overflow-x-auto px-gutter py-2 motion-safe:scroll-smooth md:gap-8"
            >
                {photos.map(({ src, alt }, index) => (
                    <li key={src} className="w-(--gallery-photo) shrink-0 snap-start">
                        <button
                            type="button"
                            onClick={() => onOpen(index)}
                            className="block w-full cursor-pointer"
                        >
                            <img
                                src={src}
                                alt={alt}
                                loading="lazy"
                                className="aspect-square w-full object-cover"
                            />
                        </button>
                    </li>
                ))}
            </ul>
            <div className="grid h-(--gallery-arrows) items-end">
                <PhotoArrows onMove={move} atStart={atStart} atEnd={atEnd} />
            </div>
        </>
    )
}
