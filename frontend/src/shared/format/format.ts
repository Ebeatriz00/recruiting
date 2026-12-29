const money = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
const number = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 4 })
const date = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeStyle: 'short' })

export const formatMoney = (value: number) => money.format(value)
export const formatNumber = (value: number) => number.format(value)
export const formatDate = (value: string) => date.format(new Date(value))
export const formatPercent = (value: number) => `${number.format(value)} %`

const soles = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
  maximumFractionDigits: 0,
})
const day = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short' })

export const formatSoles = (value: number) => soles.format(value)
export const formatDay = (value: string) => day.format(new Date(value))
