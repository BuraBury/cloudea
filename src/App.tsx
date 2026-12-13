import { Route, Routes } from 'react-router'
import { policyPath } from './data/links.ts'
import HomePage from './pages/HomePage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'
import PolicyPage from './pages/PolicyPage.tsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path={policyPath} element={<PolicyPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
