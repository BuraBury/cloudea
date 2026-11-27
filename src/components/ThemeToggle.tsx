import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { applyTheme, saveTheme, storedTheme } from '../lib/theme.ts'

export default function ThemeToggle() {
  const { t } = useTranslation()
  const [theme, setTheme] = useState(storedTheme)
  const dark = theme === 'dark'

  const toggle = () => {
    const next = dark ? 'light' : 'dark'
    applyTheme(next)
    saveTheme(next)
    setTheme(next)
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={t('nav.darkTheme')}
      title={t('nav.darkTheme')}
      onClick={toggle}
      className="grid size-10 cursor-pointer place-items-center rounded-full border border-ink/25"
    >
      {/* Shows what a press switches to: a moon in light, a sun in dark. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
      >
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        ) : (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        )}
      </svg>
    </button>
  )
}
