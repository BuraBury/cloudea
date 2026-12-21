import TextPage from '../components/TextPage.tsx'
import TextWithLinks from '../components/TextWithLinks.tsx'
import {
    policySections,
    policyTitle,
    type Clause,
    type ClauseList,
    type PolicySection,
} from '../data/policy.ts'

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

function Blocks({ blocks }: Pick<PolicySection, 'blocks'>) {
    return blocks.map((block, index) =>
        typeof block === 'string' ? <p key={index}>{block}</p> : <Clauses key={index} {...block} />,
    )
}

const sections = policySections.map(({ number, heading, blocks }) => ({
    heading: `${number} ${heading}`,
    content: <Blocks blocks={blocks} />,
}))

export default function PolicyPage() {
    return (
        <TextPage
            title={policyTitle.name}
            subtitle={policyTitle.salon}
            sections={sections}
            lang="pl"
        />
    )
}
