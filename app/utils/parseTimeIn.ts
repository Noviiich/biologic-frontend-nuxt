export function parseTimeIn(value?: string | null): number | undefined {
  if (!value) return undefined

  const match = value.match(/^(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})$/)
  if (!match) return undefined

  const [, day, month, year, hour, minute] = match

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute)
  ).getTime()
}