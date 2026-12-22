import { useTranslation } from 'react-i18next'
import { policyPath, privacyPath } from '../data/links.ts'
import { useLocalizedPath } from '../hooks/useLocalizedPath.ts'
import { isBookingLinked } from '../lib/bookingAccess.ts'

export default function PolicyLinks({ className }: { className: string }) {
    const { t } = useTranslation()
    const policyHref = useLocalizedPath(policyPath)
    const privacyHref = useLocalizedPath(privacyPath)

    return (
        <>
            <a href={policyHref} className={className}>
                {t('policy.link')}
            </a>
            {isBookingLinked() && (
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
