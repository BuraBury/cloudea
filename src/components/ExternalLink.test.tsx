import { screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import pl from '../i18n/locales/pl.json'
import { renderAt } from '../test/renderAt.tsx'

it('opens every link that leaves the home page in a new tab and says so', async () => {
    await renderAt('/')
    const leaving = screen
        .getAllByRole<HTMLAnchorElement>('link', { hidden: true })
        .filter((link) => link.origin !== location.origin)

    expect(leaving).not.toHaveLength(0)
    for (const link of leaving) {
        expect(link).toHaveAttribute('target', '_blank')
        expect(link).toHaveAccessibleName(expect.stringContaining(pl.opensInNewTab))
    }
})
