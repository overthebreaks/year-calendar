import '@testing-library/jest-dom'
import { beforeEach } from 'vitest'

// Create a mock localStorage if it doesn't have proper methods
let store = {}
if (typeof localStorage !== 'undefined' && typeof localStorage.setItem !== 'function') {
  global.localStorage = {
    getItem: (key) => store[key] ?? null,
    setItem: (key, value) => {
      store[key] = String(value)
    },
    removeItem: (key) => {
      delete store[key]
    },
    clear: () => {
      Object.keys(store).forEach(key => delete store[key])
    },
    get length() {
      return Object.keys(store).length
    },
    key: (index) => Object.keys(store)[index] ?? null,
  }
  Object.defineProperty(global.localStorage, 'length', {
    get() {
      return Object.keys(store).length
    },
  })
}

// Clear localStorage before each test
beforeEach(() => {
  store = {}
})
