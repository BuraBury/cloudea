import { Route, Routes } from 'react-router'
import { carePath, policyPath } from './data/links.ts'
import CarePage from './pages/CarePage.tsx'
import HomePage from './pages/HomePage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'
import PolicyPage from './pages/PolicyPage.tsx'

export default function App() {
  return (
    <Routes>
      <Route path="/de?" element={<HomePage />} />
      <Route path={`/de?${carePath}`} element={<CarePage />} />
      <Route path={`/de?${policyPath}`} element={<PolicyPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
