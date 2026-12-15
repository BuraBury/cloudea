import { useTranslation } from 'react-i18next'
import Header from '../components/Header.tsx'
import TextWithLinks from '../components/TextWithLinks.tsx'
import {
    policySections,
    policyTitle,
    type Clause,
    type ClauseList,
    type PolicySection,
} from '../data/policy.ts'

const sectionId = (index: number) => `paragraf-${index + 1}`

function Contents() {
    const { t } = useTranslation()

    return (
        <nav aria-label={t('policy.contents')} className="mt-10">
            <ul lang="pl" className="grid gap-1 border-l border-brown pl-5">
                {policySections.map(({ number, heading }, index) => (
                    <li key={number}>
                        <a
                            href={`#${sectionId(index)}`}
                            className="inline-block py-1 underline-offset-4 hover:underline"
                        >
                            {number} {heading}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    )
}

function ClauseItem({ clause }: { clause: Clause }) {
    if (typeof clause === 'string') {
        return (
            <li className="pl-2">
                <TextWithLinks text={clause} />
            </li>
        )
    }

    return (
        <li className="pl-2">
            {clause.text}
            <ol className="mt-3 grid list-[letter-bracket] gap-2 pl-6">
                {clause.points.map((point) => (
                    <li key={point} className="pl-2">
                        {point}
                    </li>
                ))}
            </ol>
        </li>
    )
}

function Clauses({ start, clauses }: ClauseList) {
    return (
        <ol start={start} className="grid list-decimal gap-4 pl-7">
            {clauses.map((clause, index) => (
                <ClauseItem key={index} clause={clause} />
            ))}
        </ol>
    )
}

function PolicySectionText({ id, section }: { id: string; section: PolicySection }) {
    return (
        <section id={id} aria-labelledby={`${id}-heading`} className="mt-section scroll-mt-28">
            <h2 id={`${id}-heading`} className="text-2xl font-medium text-balance">
                {section.number} {section.heading}
            </h2>
            <div className="mt-6 grid gap-4">
                {section.blocks.map((block, index) =>
                    typeof block === 'string' ? (
                        <p key={index}>{block}</p>
                    ) : (
                        <Clauses key={index} {...block} />
                    ),
                )}
            </div>
        </section>
    )
}

export default function PolicyPage() {
    return (
        <>
            <Header />
            <main className="px-gutter pt-32 pb-section leading-relaxed">
                <div className="page-width">
                    <article className="max-w-[60ch] wrap-anywhere text-pretty">
                        <h1 lang="pl" className="text-balance">
                            <span className="block text-heading font-medium">
                                {policyTitle.name}
                            </span>{' '}
                            <span className="mt-4 block text-xl">{policyTitle.salon}</span>
                        </h1>
                        <Contents />
                        <div lang="pl">
                            {policySections.map((section, index) => (
                                <PolicySectionText
                                    key={section.number}
                                    id={sectionId(index)}
                                    section={section}
                                />
                            ))}
                        </div>
                    </article>
                </div>
            </main>
        </>
    )
}
