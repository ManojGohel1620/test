import type { Middleware } from '@reduxjs/toolkit'

/** Lightweight development tracing without noisy production logs */
export const loggerMiddleware: Middleware = () => (next) => (action) => {
  if (import.meta.env.DEV && typeof action === 'object' && action && 'type' in action) {
    console.debug(`[redux] ${String((action as { type: string }).type)}`)
  }
  return next(action)
}
