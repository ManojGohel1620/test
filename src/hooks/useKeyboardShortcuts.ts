import { useEffect } from 'react'

type ShortcutMap = Record<string, (event: KeyboardEvent) => void>

/**
 * Binds global shortcuts. Keys use lowercase labels like 'k' with ctrl/meta prefixes handled.
 */
export function useKeyboardShortcuts(map: ShortcutMap, enabled = true): void {
  useEffect(() => {
    if (!enabled) return

    const onKey = (event: KeyboardEvent) => {
      const parts: string[] = []
      if (event.metaKey || event.ctrlKey) parts.push('mod')
      if (event.shiftKey) parts.push('shift')
      if (event.altKey) parts.push('alt')
      parts.push(event.key.toLowerCase())

      const combo = parts.join('+')
      const handler = map[combo]
      if (handler) {
        event.preventDefault()
        handler(event)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enabled, map])
}
