/**
 * redux-persist storage engine for the browser.
 * Default import from `redux-persist/lib/storage` can break under Vite/ESM
 * interop (`storage.getItem` / `setItem` missing). This adapter talks to
 * `localStorage` directly with the Promise API redux-persist expects.
 */

type PersistStorage = {
  getItem(key: string): Promise<string | null>
  setItem(key: string, value: string): Promise<void>
  removeItem(key: string): Promise<void>
}

export const persistLocalStorage: PersistStorage = {
  getItem(key) {
    try {
      return Promise.resolve(globalThis.localStorage?.getItem(key) ?? null)
    } catch {
      return Promise.resolve(null)
    }
  },
  setItem(key, value) {
    try {
      globalThis.localStorage?.setItem(key, value)
    } catch {
      /* quota / private mode */
    }
    return Promise.resolve()
  },
  removeItem(key) {
    try {
      globalThis.localStorage?.removeItem(key)
    } catch {
      /* ignore */
    }
    return Promise.resolve()
  },
}
