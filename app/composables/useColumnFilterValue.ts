import { computed } from 'vue'
import type { Ref, WritableComputedRef } from 'vue'

type ColumnFilter = {
  id: string
  value: unknown
}

export function useColumnFilterValue(
  columnFilters: Ref<ColumnFilter[]>,
  columnId: string
): WritableComputedRef<string> {
  return computed({
    get: () => {
      const filter = columnFilters.value.find(filter => filter.id === columnId)

      return typeof filter?.value === 'string' ? filter.value : ''
    },

    set: (value: string) => {
      const normalizedValue = value.trim()

      columnFilters.value = [
        ...columnFilters.value.filter(filter => filter.id !== columnId),
        ...(normalizedValue ? [{ id: columnId, value: normalizedValue }] : [])
      ]
    }
  })
}