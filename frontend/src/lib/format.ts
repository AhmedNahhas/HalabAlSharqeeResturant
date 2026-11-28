const currencyLabels: Record<string, string> = {
  SYP: 'ل.س',
  USD: '$',
  EUR: '€',
  TRY: '₺',
  SAR: 'ر.س',
  AED: 'د.إ',
}

export function currencyLabel(code: string): string {
  return currencyLabels[code] ?? code
}

const numberFormatter = new Intl.NumberFormat('en-US')

export function formatNumber(value: number): string {
  return numberFormatter.format(Math.round(value))
}

export function formatMoney(value: number, code = 'SYP'): string {
  return `${formatNumber(value)} ${currencyLabel(code)}`
}

const timeFormatter = new Intl.DateTimeFormat('ar-SY-u-nu-latn', {
  hour: '2-digit',
  minute: '2-digit',
})

const dateFormatter = new Intl.DateTimeFormat('ar-SY-u-nu-latn', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const shortDateFormatter = new Intl.DateTimeFormat('ar-SY-u-nu-latn', {
  day: 'numeric',
  month: 'short',
})

const monthFormatter = new Intl.DateTimeFormat('ar-SY-u-nu-latn', {
  month: 'short',
})

export function formatTime(iso: string): string {
  return timeFormatter.format(new Date(iso))
}

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso))
}

export function formatShortDate(iso: string): string {
  return shortDateFormatter.format(new Date(iso))
}

export function formatMonth(date: Date): string {
  return monthFormatter.format(date)
}

export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} — ${formatTime(iso)}`
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'الآن'
  if (minutes < 60) return `قبل ${minutes} دقيقة`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `قبل ${hours} ساعة`
  const days = Math.floor(hours / 24)
  if (days < 30) return `قبل ${days} يوم`
  const months = Math.floor(days / 30)
  return `قبل ${months} شهر`
}

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}
