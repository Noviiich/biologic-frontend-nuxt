export function useApiDateParser() {
  function parseApiDate(value: string | null | undefined): Date | null {
    if (!value) {
      return null
    }

    const match = value.match(
      /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?)?(Z|[+-]\d{2}(?::?\d{2})?)?$/
    )

    if (!match) {
      return null
    }

    const [
      ,
      year,
      month,
      day,
      hours = '00',
      minutes = '00',
      seconds = '00',
      fraction = '0',
      timezone
    ] = match

    const milliseconds = Number(fraction.slice(0, 3).padEnd(3, '0'))
    const utcTimestamp = Date.UTC(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hours),
      Number(minutes),
      Number(seconds),
      milliseconds
    )

    if (!timezone || timezone === 'Z') {
      const parsedDate = new Date(utcTimestamp)
      return Number.isNaN(parsedDate.getTime()) ? null : parsedDate
    }

    const normalizedTimezone = timezone.replace(/([+-]\d{2})$/, '$1:00')
    const timezoneMatch = normalizedTimezone.match(/^([+-])(\d{2}):(\d{2})$/)

    if (!timezoneMatch) {
      return null
    }

    const [, sign, tzHours, tzMinutes] = timezoneMatch
    const offsetMinutes = (Number(tzHours) * 60 + Number(tzMinutes)) * (sign === '+' ? 1 : -1)
    const parsedDate = new Date(utcTimestamp - offsetMinutes * 60 * 1000)

    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate
  }

  return {
    parseApiDate
  }
}
