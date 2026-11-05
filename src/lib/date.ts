export const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

export const WEEKDAYS_LONG = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
]

export const WEEKDAYS_SHORT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

export function startOfDay(date: Date) {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy
}

export function addDays(date: Date, amount: number) {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + amount)
  return copy
}

export function addMonths(date: Date, amount: number) {
  const copy = new Date(date.getFullYear(), date.getMonth() + amount, 1)
  return copy
}

export function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function isoDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function fromIso(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

/** Capitalizes only the first letter, keeping the rest of the sentence intact. */
export function capitalizeFirst(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function formatLongDate(date: Date) {
  return `${capitalizeFirst(WEEKDAYS_LONG[date.getDay()])}, ${date.getDate()} de ${MONTHS[date.getMonth()]}`
}

export function formatShortDate(date: Date) {
  return `${String(date.getDate()).padStart(2, '0')} ${MONTHS[date.getMonth()].slice(0, 3)}`
}

export function formatMonthYear(date: Date) {
  return `${capitalize(MONTHS[date.getMonth()])} de ${date.getFullYear()}`
}
export function formatWeekday(date: Date) {
  return WEEKDAYS_LONG[date.getDay()]
}

export function relativeDay(date: Date, today = startOfDay(new Date())) {
  const target = startOfDay(date).getTime()
  const base = startOfDay(today).getTime()
  const diff = Math.round((target - base) / 86_400_000)

  if (diff === 0) return 'Hoje'
  if (diff === 1) return 'Amanhã'
  if (diff === -1) return 'Ontem'
  if (diff > 1 && diff < 7) return `Em ${diff} dias`
  if (diff < -1 && diff > -7) return `Há ${Math.abs(diff)} dias`
  return formatShortDate(date)
}

export function weekdayLabel(date: Date) {
  return capitalize(WEEKDAYS_LONG[date.getDay()])
}

export function getWeekDays(reference: Date) {
  const day = reference.getDay()
  const diffToMonday = day === 0 ? -6 : 1 - day
  const monday = addDays(startOfDay(reference), diffToMonday)
  return Array.from({ length: 5 }, (_, index) => addDays(monday, index))
}

export function getMonthGrid(reference: Date) {
  const first = new Date(reference.getFullYear(), reference.getMonth(), 1)
  const start = addDays(first, -((first.getDay() + 6) % 7))
  return Array.from({ length: 42 }, (_, index) => addDays(start, index))
}

export function greetingForNow() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}
