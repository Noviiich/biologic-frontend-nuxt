export function useRuDateTimeParser() {
  function parseRuDateTime(value: string | null | undefined): Date | null {
    if (!value) return null

    const [datePart, timePart = '00:00'] = value.split(' ')
    if (!datePart) return null

    const [day, month, year] = datePart.split('.').map(Number)
    const [hours, minutes] = timePart.split(':').map(Number)

    if (!day || !month || !year) return null

    const parsedDate = new Date(
      year,
      month - 1,
      day,
      Number.isNaN(hours) ? 0 : hours,
      Number.isNaN(minutes) ? 0 : minutes
    )

    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate
  }

  return {
    parseRuDateTime
  }
}