import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import '../i18n'

// jsdom has no WebGL.
HTMLCanvasElement.prototype.getContext = () => null

afterEach(cleanup)
