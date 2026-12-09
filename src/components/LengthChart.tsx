import { useTranslation } from 'react-i18next'
import chart from '../assets/length-chart.webp'

export default function LengthChart() {
  const { t } = useTranslation()

  return (
    <figure className="mx-auto w-full max-w-72">
      {/* The graphic is transparent with dark lettering, so it gets an ivory
          card behind it. */}
      <img
        src={chart}
        alt={t('services.lengthChart.alt')}
        width={924}
        height={1230}
        loading="lazy"
        className="block h-auto w-full rounded-[26px] bg-ivory"
      />
      <figcaption className="mt-4 text-center text-xs leading-relaxed tracking-[0.06em] text-muted">
        {t('services.lengthChart.caption')}
      </figcaption>
    </figure>
  )
}
