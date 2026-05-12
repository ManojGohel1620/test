import axios from 'axios'

export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined
    if (typeof data?.message === 'string') return data.message
    if (error.message) return error.message
  }
  if (error instanceof Error) return error.message
  return fallback
}
