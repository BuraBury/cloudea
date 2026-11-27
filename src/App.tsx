import { useTranslation } from 'react-i18next'
import { Link, Route, Routes } from 'react-router'
import NotFoundPage from './pages/NotFoundPage.tsx'
import PlaceholderPage from './pages/PlaceholderPage.tsx'
import { routes } from './routes.ts'

export default function App() {
  const { t } = useTranslation()

  return (
    <>
      <nav className="flex flex-wrap gap-4 p-4">
        {routes.map(({ path, page }) => (
          <Link key={path} to={path}>
            {t(`nav.${page}`)}
          </Link>
        ))}
      </nav>
      <main className="p-4">
        <Routes>
          {routes.map(({ path, page }) => (
            <Route
              key={path}
              path={path}
              element={<PlaceholderPage page={page} />}
            />
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  )
}
