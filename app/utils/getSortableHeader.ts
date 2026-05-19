import type { Column } from "@tanstack/table-core"
import { h, resolveComponent } from 'vue'

export function getSortableHeader<T>(column: Column<T>, label: string) {
  const isSorted = column.getIsSorted()
  const UButton = resolveComponent('UButton')

  return h(UButton, {
    color: 'neutral',
    variant: 'ghost',
    label,
    icon: isSorted
      ? isSorted === 'asc'
        ? 'i-lucide-arrow-up-narrow-wide'
        : 'i-lucide-arrow-down-wide-narrow'
      : 'i-lucide-arrow-up-down',
    class: '-mx-2.5',
    onClick: () => column.toggleSorting(isSorted === 'asc')
  })
}