import type { Range } from '~/types'

export function useDateRangeFilter<T>(
  items: Ref<T[]>,
  range: Ref<Range>,
  getDate: (item: T) => Date | null
) {
  return computed(() => {
    const startDate = new Date(range.value.start)
    startDate.setHours(0, 0, 0, 0)

    const endDate = new Date(range.value.end)
    endDate.setHours(23, 59, 59, 999)

    return items.value.filter((item) => {
      const date = getDate(item)

      return date && date >= startDate && date <= endDate
    })
  })
}