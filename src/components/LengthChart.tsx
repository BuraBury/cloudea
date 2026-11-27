import { useTranslation } from 'react-i18next'
import chart from '../assets/length-chart.webp'

export default function LengthChart() {
  const { t } = useTranslation()

  return (
    <figure className="mx-auto w-full max-w-72">
      {/* The graphic is transparent with dark lettering, so in the dark theme
          it gets a light card behind it. */}
      <img
        src={chart}
        alt={t('services.lengthChart.alt')}
        width={924}
        height={1230}
        loading="lazy"
        className="block h-auto w-full rounded-3xl in-data-[theme=dark]:bg-[#f1eae2]"
      />
      <figcaption className="mt-3 text-center text-sm text-taupe-dark">
        {t('services.lengthChart.caption')}
      </figcaption>
    </figure>
  )
}
