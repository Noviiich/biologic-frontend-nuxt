<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import { upperFirst } from 'scule'
import { getPaginationRowModel } from '@tanstack/table-core'
import type { Row } from '@tanstack/table-core'
import type { Obrs, Range } from '~/types'
import type { ApiListResponse } from '~/types/api'
import ObrsDetailModal from '~/components/obrs/DetailModal.vue'
import ObrsEditModal from '~/components/obrs/EditModal.vue'

/* -------------------------------------------------------------------------- */
/* Components                                                                 */
/* -------------------------------------------------------------------------- */

const UButton = resolveComponent('UButton')
const UBadge = resolveComponent('UBadge')
const UDropdownMenu = resolveComponent('UDropdownMenu')
const UCheckbox = resolveComponent('UCheckbox')

/* -------------------------------------------------------------------------- */
/* Composables                                                                */
/* -------------------------------------------------------------------------- */

const toast = useToast()
const table = useTemplateRef('table')
const apiClient = useApiClient()
const sortableHeader = useSortableHeader()
const { getMonthName } = useMonthName()
const { parseRuDateTime } = useRuDateTimeParser()

/* -------------------------------------------------------------------------- */
/* State                                                                      */
/* -------------------------------------------------------------------------- */

const rowSelection = ref({ 1: true })
const urgentFilter = ref('all')
const statusFilter = ref('all')
const detailsOpen = ref(false)
const editOpen = ref(false)
const selectedItem = ref<Obrs | null>(null)
const columnFilters = ref([{
  id: 'id',
  value: ''
}])
const columnVisibility = ref({
  target: false,
  obr_type_id: false,
})
const pagination = ref({
  pageIndex: 0,
  pageSize: 10
})
const timeInRange = shallowRef<Range>({
  start: new Date(2023, 0, 1),
  end: new Date()
})

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const urgencyFilterItems = [
  { label: 'Все', value: 'all' },
  { label: 'Да', value: 'true' },
  { label: 'Нет', value: 'false' }
]

const statusFilterItems = [
  { label: 'Все', value: 'all' },
  { label: 'Соответствует', value: '1' },
  { label: 'Не соответствует', value: '2' },
  { label: 'В процессе', value: '3' }
]

/* -------------------------------------------------------------------------- */
/* Data                                                                       */
/* -------------------------------------------------------------------------- */

const rawItems = computed(() => data.value?.data ?? [])
const id = useColumnFilterValue(columnFilters, 'id')

const { data, status, refresh } = await useAsyncData<ApiListResponse<Obrs>>('obrs', async () => {
  return await apiClient.obrs.getAll()
})

const items = useDateRangeFilter(
  rawItems,
  timeInRange,
  (obr) => parseRuDateTime(obr.time_in)
)

/* -------------------------------------------------------------------------- */
/* Actions                                                                    */
/* -------------------------------------------------------------------------- */

async function refreshItemsData() {
  await refresh()
  // Очищаем выделение после обновления
  rowSelection.value = { 1: true }
}

async function deleteItem(id: number) {
  try {
    await apiClient.obrs.delete(id)
    await refresh()

    toast.add({
      title: 'Успешно',
      description: `Удален ${id} образец`
    })
  } catch {
    toast.add({
      title: 'Ошибка',
      description: 'Ошибка при удалении образца',
      color: 'error'
    })
  }
}

function getRowItems(row: Row<Obrs>) {
  return [
    {
      type: 'label',
      label: 'Действия'
    },
    {
      label: 'Скопировать ID образца',
      icon: 'i-lucide-copy',
      onSelect() {
        navigator.clipboard.writeText(row.original.id.toString())
        toast.add({
          title: 'Скопировано в буфер обмена',
          description: 'ID образца скопирован в буфер обмена'
        })
      }
    },
    {
      type: 'separator'
    },
    {
      label: 'Посмотреть детали образца',
      icon: 'i-lucide-list',
       onSelect() {
        selectedItem.value = row.original
        detailsOpen.value = true
      }
    },
    {
      label: 'Изменить образец',
      icon: 'i-lucide-edit',
      onSelect() {
        selectedItem.value = row.original
        editOpen.value = true
      }
    },
    {
      type: 'separator'
    },
    {
      label: 'Удалить образец',
      icon: 'i-lucide-trash',
      color: 'error',
      onSelect() {
        deleteItem(row.original.id)
      }
    }
  ]
}

/* -------------------------------------------------------------------------- */
/* Watchers                                                                   */
/* -------------------------------------------------------------------------- */

watch(() => urgentFilter.value, (newVal) => {
  if (!table?.value?.tableApi) return

  const urgentColumn = table.value.tableApi.getColumn('urgent')
  if (!urgentColumn) return

  if (newVal === 'all') {
    urgentColumn.setFilterValue(undefined)
  } else {
    urgentColumn.setFilterValue(newVal === 'true')
  }
})

watch(() => statusFilter.value, (newVal) => {
  const statusColumn = table.value?.tableApi?.getColumn('status_id')
  if (!statusColumn) return

  if (newVal === 'all') {
    statusColumn.setFilterValue(undefined)
  } else {
    statusColumn.setFilterValue(newVal)
  }
})

watch(
  () => timeInRange.value,
  () => {
    pagination.value.pageIndex = 0
    rowSelection.value = { 1: true }
  },
  { deep: true }
)

/* -------------------------------------------------------------------------- */
/* Columns                                                                    */
/* -------------------------------------------------------------------------- */

const columns: TableColumn<Obrs>[] = [
  {
    id: 'select',
    header: ({ table }) =>
      h(UCheckbox, {
        'modelValue': table.getIsSomePageRowsSelected()
          ? 'indeterminate'
          : table.getIsAllPageRowsSelected(),
        'onUpdate:modelValue': (value: boolean | 'indeterminate') =>
          table.toggleAllPageRowsSelected(!!value),
        'ariaLabel': 'Select all'
      }),
    cell: ({ row }) =>
      h(UCheckbox, {
        'modelValue': row.getIsSelected(),
        'onUpdate:modelValue': (value: boolean | 'indeterminate') => row.toggleSelected(!!value),
        'ariaLabel': 'Select row'
      })
  },
  {
    accessorKey: 'id',
    filterFn: (row, columnId, filterValue) => {
      return String(row.getValue(columnId)).includes(String(filterValue).trim())
    },
    header: sortableHeader('№'),
    cell: ({ row }) => row.original.id
  },
  {
    accessorKey: 'month',
    header: sortableHeader('Месяц'),
    cell: ({ row }) => getMonthName(row.original.month)
  },
  {
    accessorKey: 'year',
    header: sortableHeader('Год'),
    cell: ({ row }) => row.original.year
  },
  {
    accessorKey: 'napr_id',
    header: sortableHeader('№ напр'),
    cell: ({ row }) => row.original.napr_id
  },
  {
    accessorKey: 'time_in',
    header: sortableHeader('Время приема'),
    cell: ({ row }) => row.original.time_in || '-'
  },
  {
    accessorKey: 'urgent',
    header: sortableHeader('Срочно'),
    filterFn: 'equals',
    cell: ({ row }) => {
      const color = row.original.urgent ? 'error' : 'success'

      return h(UBadge, { class: 'capitalize', variant: 'subtle', color }, () =>
        row.original.urgent ? 'Да' : 'Нет'
      )
    }
  },
  {
    accessorKey: 'time_out',
    header: sortableHeader('Время выпуска'),
    cell: ({ row }) => row.original.time_out || '-'
  },
  {
    accessorKey: 'obr_type_id',
    header: sortableHeader('Тип образца'),
    cell: ({ row }) => row.original.obr_type_name
  },
  {
    accessorKey: 'protocol_id',
    header: sortableHeader('Протокол'),
    cell: ({ row }) => row.original.protocol_id || '-'
  },
  {
    accessorKey: 'name',
    header: sortableHeader('Наименование образца'),
    cell: ({ row }) => row.original.name
  },
  {
    accessorKey: 'status_id',
    filterFn: (row, columnId, filterValue) => {
        return String(row.getValue(columnId)) === String(filterValue)
    },
    header: sortableHeader('Результат'),
    cell: ({ row }) => {
      const statusMap = {
        1: { label: 'Соответствует', color: 'success' },
        2: { label: 'Не соответствует', color: 'error' },
        3: { label: 'В процессе', color: 'warning' }
      }
      
      const statusId = row.original.status_id
      const status = statusMap[statusId as keyof typeof statusMap] || { label: 'Неизвестно', color: 'gray' }

      return h(UBadge, { class: 'capitalize', variant: 'subtle', color: status.color }, () =>
        status.label
      )
    }
  },
  {
    accessorKey: 'target',
    header: sortableHeader('Цель'),
    cell: ({ row }) => row.original.target || '-'
  },
  {
    accessorKey: 'simple_status',
    header: sortableHeader('Завершено'),
    filterFn: 'equals',
    cell: ({ row }) => {
      const color = row.original.simple_status ? 'success' : 'warning'

      return h(UBadge, { class: 'capitalize', variant: 'subtle', color }, () =>
        row.original.simple_status ? 'Да' : 'Нет'
      )
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      return h(
        'div',
        { class: 'text-right' },
        h(
          UDropdownMenu,
          {
            content: {
              align: 'end'
            },
            items: getRowItems(row)
          },
          () =>
            h(UButton, {
              icon: 'i-lucide-ellipsis-vertical',
              color: 'neutral',
              variant: 'ghost',
              class: 'ml-auto'
            }) 
        )
      )
    }
  }
]
</script>

<template>
  <UDashboardPanel id="customers">
    <template #header>
      <UDashboardNavbar title="Образцы">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>

        <template #right>
          <ObrsAddModal />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-wrap items-center justify-between gap-1.5">
        <div class="flex flex-wrap items-end gap-1.5">
          <UInput
            v-model="id"
            class="max-w-sm"
            icon="i-lucide-search"
            placeholder="Поиск номера"
          />
          <DateRangePicker v-model="timeInRange" />
        </div>
        <div class="flex flex-wrap items-end gap-1.5">
            <ObrsDeleteModal 
                :count="table?.tableApi?.getFilteredSelectedRowModel().rows.length"
                :ids="table?.tableApi?.getFilteredSelectedRowModel().rows.map((row: Row<Obrs>) => row.original.id)"
                @deleted="refreshItemsData"
            >
                <UButton
                  v-if="table?.tableApi?.getFilteredSelectedRowModel().rows.length"
                  label="Delete"
                  color="error"
                  variant="subtle"
                  icon="i-lucide-trash"
                >
                <template #trailing>
                    <UKbd>
                    {{ table?.tableApi?.getFilteredSelectedRowModel().rows.length }}
                    </UKbd>
                </template>
                </UButton>
            </ObrsDeleteModal>

            <div class="flex flex-col gap-1">
                <span class="text-xs font-medium text-muted">Срочность</span>
                <USelect
                  v-model="urgentFilter"
                  :items="urgencyFilterItems"
                  :ui="{ trailingIcon: 'group-data-[state=open]:rotate-180 transition-transform duration-200' }"
                  placeholder="Фильтр по срочности"
                  class="min-w-28"
                />
            </div>

            <div class="flex flex-col gap-1">
                <span class="text-xs font-medium text-muted">Результат</span>
                <USelect
                  v-model="statusFilter"
                  :items="statusFilterItems"
                  :ui="{ trailingIcon: 'group-data-[state=open]:rotate-180 transition-transform duration-200' }"
                  placeholder="Фильтр по результату"
                  class="min-w-32"
                />
            </div>

            <UDropdownMenu
                :items="
                table?.tableApi
                    ?.getAllColumns()
                    .filter((column: any) => column.getCanHide())
                    .map((column: any) => ({
                    label: upperFirst(column.id),
                    type: 'checkbox' as const,
                    checked: column.getIsVisible(),
                    onUpdateChecked(checked: boolean) {
                        table?.tableApi?.getColumn(column.id)?.toggleVisibility(!!checked)
                    },
                    onSelect(e?: Event) {
                        e?.preventDefault()
                    }
                    }))
                "
                :content="{ align: 'end' }"
            >
                <UButton
                  label="Display"
                  color="neutral"
                  variant="outline"
                  trailing-icon="i-lucide-settings-2"
                />
            </UDropdownMenu>
        </div>
      </div>

      <UTable
        ref="table"
        v-model:column-filters="columnFilters"
        v-model:column-visibility="columnVisibility"
        v-model:row-selection="rowSelection"
        v-model:pagination="pagination"
        :pagination-options="{
          getPaginationRowModel: getPaginationRowModel()
        }"
        class="shrink-0"
        :data="items"
        :columns="columns"
        :loading="status === 'pending'"
        :ui="{
          base: 'table-fixed border-separate border-spacing-0',
          thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none',
          tbody: '[&>tr]:last:[&>td]:border-b-0',
          th: 'py-2 first:rounded-l-lg last:rounded-r-lg border-y border-default first:border-l last:border-r',
          td: 'border-b border-default',
          separator: 'h-0'
        }"
      />
      <ObrsDetailModal
        v-model:open="detailsOpen"
        :obr="selectedItem"
      />
      <ObrsEditModal
        v-model:open="editOpen"
        :obr="selectedItem"
        @updated="refreshItemsData"
      />

      <div class="flex items-center justify-between gap-3 border-t border-default pt-4 mt-auto">
        <div class="text-sm text-muted">
          {{ table?.tableApi?.getFilteredSelectedRowModel().rows.length || 0 }} из
          {{ table?.tableApi?.getFilteredRowModel().rows.length || 0 }} строк выбрано.
        </div>

        <div class="flex items-center gap-1.5">
          <UPagination
            :default-page="(table?.tableApi?.getState().pagination.pageIndex || 0) + 1"
            :items-per-page="table?.tableApi?.getState().pagination.pageSize"
            :total="table?.tableApi?.getFilteredRowModel().rows.length"
            @update:page="(p: number) => table?.tableApi?.setPageIndex(p - 1)"
          />
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
