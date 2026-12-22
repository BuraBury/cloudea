import { useTranslation } from 'react-i18next'
import { bookingIsPublic, policyPath, privacyPath } from '../data/links.ts'
import { useLocalizedPath } from '../hooks/useLocalizedPath.ts'

export default function PolicyLinks({ className }: { className: string }) {
    const { t } = useTranslation()
    const policyHref = useLocalizedPath(policyPath)
    const privacyHref = useLocalizedPath(privacyPath)

    return (
        <>
            <a href={policyHref} className={className}>
                {t('policy.link')}
            </a>
            {(bookingIsPublic || import.meta.env.DEV) && (
                <>
                    {' · '}
                    <a href={privacyHref} className={className}>
                        {t('privacy.link')}
                    </a>
                </>
            )}
        </>
    )
}
