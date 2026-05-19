// composables/useSortableHeader.ts
import { h } from 'vue'
import { UButton } from '#components'

type SortDirection = false | 'asc' | 'desc'

type SortableColumn = {
  getIsSorted: () => SortDirection
  toggleSorting: (desc?: boolean) => void
}

type SortableHeaderOptions = {
  class?: string
  ascIcon?: string
  descIcon?: string
  defaultIcon?: string
}

export function useSortableHeader(options: SortableHeaderOptions = {}) {
  const {
    class: buttonClass = '-mx-2.5',
    ascIcon = 'i-lucide-arrow-up-narrow-wide',
    descIcon = 'i-lucide-arrow-down-wide-narrow',
    defaultIcon = 'i-lucide-arrow-up-down'
  } = options

  return function sortableHeader(label: string) {
    return ({ column }: { column: SortableColumn }) => {
      const isSorted = column.getIsSorted()

      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label,
        icon: isSorted
          ? isSorted === 'asc'
            ? ascIcon
            : descIcon
          : defaultIcon,
        class: buttonClass,
        onClick: () => column.toggleSorting(isSorted === 'asc')
      })
    }
  }
}