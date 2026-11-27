import { Route, Routes, useLocation } from 'react-router'
import HomePage from './pages/HomePage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'

const homePaths = ['/', '/rezerwacja']

export default function App() {
  const { pathname } = useLocation()

  // Booking is a layer over the single page. Rendering both addresses from the
  // same element keeps the page mounted, so the scroll position survives.
  if (homePaths.includes(pathname)) return <HomePage />

  return (
    <Routes>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
