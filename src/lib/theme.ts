export type Theme = 'light' | 'dark'

const key = 'cloudea-theme'

/** Light unless the visitor chose dark before. */
export function storedTheme(): Theme {
  try {
    return localStorage.getItem(key) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light' // storage can be blocked, for example in private browsing
  }
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(key, theme)
  } catch {
    // The choice then lasts only until the page is reloaded.
  }
}
