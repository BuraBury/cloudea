import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router'
import Dialog from './Dialog.tsx'

export default function BookingDialog() {
  const { t } = useTranslation()
  const { pathname, state } = useLocation()
  const navigate = useNavigate()

  if (pathname !== '/rezerwacja') return null

  // Go back if the visitor opened booking from the page; someone who arrived on
  // /rezerwacja directly has no page to go back to.
  const close = () =>
    state?.fromPage ? navigate(-1) : navigate('/', { replace: true })

  return (
    <Dialog label={t('booking.title')} onClose={close}>
      <div className="mx-auto mt-24 max-w-xl text-center">
        <h2 className="font-display text-6xl">{t('booking.title')}</h2>
        <p className="mt-6">{t('booking.soon')}</p>
      </div>
    </Dialog>
  )
}
