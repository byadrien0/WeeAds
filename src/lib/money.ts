export function centsToEuros(cents: number): number {
  return Math.round(cents) / 100
}

export function eurosToCents(euros: number): number {
  return Math.round(euros * 100)
}

export function formatCents(cents: number, currency = 'EUR'): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(centsToEuros(cents))
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}

export function formatPercent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)} %`
}
