import axios from 'axios'
import { API_BASE_URL } from '@/constants/api'
import { STORAGE_KEYS } from '@/constants/storage-keys'

export const http = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30_000,
})

/** Synced from Redux + used immediately after login before persist flush */
let memoryToken: string | null = null

export function setAuthToken(token: string | null): void {
  memoryToken = token
}

function readPersistedToken(): string | null {
  try {
    const raw = localStorage.getItem(`persist:${STORAGE_KEYS.authPersist}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { auth?: string }
    if (!parsed.auth) return null
    const authState = JSON.parse(parsed.auth) as { token?: string | null }
    return authState.token ?? null
  } catch {
    return null
  }
}

http.interceptors.request.use((config) => {
  const token = memoryToken ?? readPersistedToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status as number | undefined
    if (status === 401) {
      window.dispatchEvent(new CustomEvent('auth:unauthorized'))
    }
    return Promise.reject(error)
  },
)
