import { useRef, useState } from 'react'

export function useCarousel() {
  const list = useRef<HTMLUListElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const updateEnds = () => {
    const { scrollLeft, scrollWidth, clientWidth } = list.current!
    setAtStart(scrollLeft <= 1)
    setAtEnd(scrollLeft >= scrollWidth - clientWidth - 1)
  }

  const move = (step: 1 | -1) => {
    const [first, second] = list.current!
      .children as HTMLCollectionOf<HTMLElement>
    list.current!.scrollBy({
      left: step * (second.offsetLeft - first.offsetLeft),
    })
  }

  return { list, atStart, atEnd, updateEnds, move }
}
