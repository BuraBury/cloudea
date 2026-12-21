import { useTranslation } from 'react-i18next'
import TextPage from '../components/TextPage.tsx'
import TextWithLinks from '../components/TextWithLinks.tsx'
import { privacySections, type PrivacyBlock } from '../data/privacy.ts'
import { useLanguage } from '../hooks/useLanguage.ts'

function Block({ block }: { block: PrivacyBlock }) {
    if (typeof block === 'string') {
        return (
            <p>
                <TextWithLinks text={block} />
            </p>
        )
    }

    return (
        <ul className="grid list-disc gap-3 pl-5">
            {block.map((item) => (
                <li key={item} className="pl-2">
                    <TextWithLinks text={item} />
                </li>
            ))}
        </ul>
    )
}

export default function PrivacyPage() {
    const { t } = useTranslation()
    const sections = privacySections[useLanguage()].map(({ heading, blocks }) => ({
        heading,
        content: blocks.map((block, index) => <Block key={index} block={block} />),
    }))

    return <TextPage title={t('privacy.heading')} sections={sections} />
}
