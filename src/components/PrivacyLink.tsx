import { useTranslation } from 'react-i18next'
import { privacyPath } from '../data/links.ts'
import { useLocalizedPath } from '../hooks/useLocalizedPath.ts'

export default function PrivacyLink() {
    const { t } = useTranslation()
    const href = useLocalizedPath(privacyPath)

    return (
        <a href={href} className="text-link">
            {t('privacy.link')}
        </a>
    )
}
