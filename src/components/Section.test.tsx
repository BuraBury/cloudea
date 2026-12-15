import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Section, SectionHeading } from './Section.tsx'

it('names each section by its own heading, wherever the heading sits', () => {
    render(
        <>
            <Section id="first" className="">
                <SectionHeading>First</SectionHeading>
            </Section>
            <Section id="second" className="">
                <p>Intro</p>
                <div>
                    <SectionHeading className="text-center">Second</SectionHeading>
                </div>
            </Section>
        </>,
    )

    for (const name of ['First', 'Second']) {
        const section = screen.getByRole('region', { name })
        expect(within(section).getByRole('heading', { name })).toBeVisible()
    }
})
