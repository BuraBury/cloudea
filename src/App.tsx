import { LazyMotion } from 'motion/react'
import { Route, Routes } from 'react-router'
import HomePage from './pages/HomePage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'

const motionFeatures = () =>
  import('./lib/motionFeatures.ts').then((module) => module.default)

export default function App() {
  return (
    <LazyMotion features={motionFeatures} strict>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </LazyMotion>
  )
}
