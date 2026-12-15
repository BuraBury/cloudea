import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import Gallery from './Gallery.tsx'

const openFirstPhoto = async () => {
    render(<Gallery />)
    await userEvent.click(screen.getByRole('button', { name: /panterkę/ }))
    return within(screen.getByRole('dialog'))
}

it('moves the row by one photo and stops at its ends', async () => {
    render(<Gallery />)
    const list = screen.getByRole('list')
    const previous = screen.getByRole('button', { name: 'Poprzednie zdjęcie' })
    const next = screen.getByRole('button', { name: 'Następne zdjęcie' })
    const scrollTo = (scrollLeft: number) => fireEvent.scroll(list, { target: { scrollLeft } })

    list.scrollBy = vi.fn()
    Object.defineProperties(list, {
        scrollWidth: { value: 1000 },
        clientWidth: { value: 400 },
    })
    Object.defineProperty(list.children[0], 'offsetLeft', { value: 20 })
    Object.defineProperty(list.children[1], 'offsetLeft', { value: 120 })

    expect(previous).toBeDisabled()
    await userEvent.click(next)
    expect(list.scrollBy).toHaveBeenLastCalledWith({ left: 100 })

    scrollTo(300)
    await userEvent.click(previous)
    expect(list.scrollBy).toHaveBeenLastCalledWith({ left: -100 })

    scrollTo(600)
    expect(next).toBeDisabled()
})

it('steps through the large photos with buttons and arrow keys, wrapping around', async () => {
    const viewer = await openFirstPhoto()
    expect(viewer.getByText('1 / 10')).toBeVisible()

    await userEvent.click(viewer.getByRole('button', { name: 'Poprzednie zdjęcie' }))
    expect(viewer.getByText('10 / 10')).toBeVisible()

    await userEvent.keyboard('{ArrowRight}')
    expect(viewer.getByText('1 / 10')).toBeVisible()

    await userEvent.click(viewer.getByRole('button', { name: 'Zamknij' }))
    expect(screen.queryByRole('dialog')).toBeNull()
})

it.each([
    ['left shows the next photo', -60, '2 / 10'],
    ['right shows the previous photo', 60, '10 / 10'],
    ['too short changes nothing', -40, '1 / 10'],
])('a swipe %s', async (_, distance, position) => {
    const viewer = await openFirstPhoto()
    const photo = viewer.getByRole('img')

    fireEvent.pointerDown(photo, { clientX: 200 })
    fireEvent.pointerUp(photo, { clientX: 200 + distance })

    expect(viewer.getByText(position)).toBeVisible()
})
