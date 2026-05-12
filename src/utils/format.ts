export function formatCurrency(value: number, currency = 'USD'): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat().format(value)
}

export function truncate(str: string, max = 80): string {
  if (str.length <= max) return str
  return `${str.slice(0, max).trim()}…`
}
