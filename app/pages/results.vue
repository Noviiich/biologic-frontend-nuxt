<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import { upperFirst } from 'scule'
import { getPaginationRowModel } from '@tanstack/table-core'
import type { Row } from '@tanstack/table-core'
import type { Results } from '~/types'
import type { ApiListResponse } from '~/types/api'
import ResultsAddModal from '~/components/results/AddModal.vue'
import ResultsDeleteModal from '~/components/results/DeleteModal.vue'
import ResultsDetailModal from '~/components/results/DetailModal.vue'
import ResultsEditModal from '~/components/results/EditModal.vue'

const UButton = resolveComponent('UButton')
const UBadge = resolveComponent('UBadge')
const UDropdownMenu = resolveComponent('UDropdownMenu')
const UCheckbox = resolveComponent('UCheckbox')
const toast = useToast()
const table = useTemplateRef('table')
const apiClient = useApiClient()

const columnFilters = ref([{ id: 'id', value: '' }])
const columnVisibility = ref({
  recommend: false,
  time_out: false
})
const rowSelection = ref({ 1: true })
const statusFilter = ref('all')
const pagination = ref({
  pageIndex: 0,
  pageSize: 10
})

const { data, status, refresh } = await useAsyncData<ApiListResponse<Results>>('results', async () => {
  const api = useApiClient()
  return await api.results.getAll()
})

const results = computed(() => data.value?.data ?? [])

async function refreshResultsData() {
  await refresh()
  rowSelection.value = { 1: true }
}

const detailsOpen = ref(false)
const editOpen = ref(false)
const selectedResult = ref<Results | null>(null)

function getResultRowItems(row: Row<Results>) {
  return [
    { type: 'label', label: 'Действия' },
    {
      label: 'Скопировать ID результата',
      icon: 'i-lucide-copy',
      onSelect() {
        navigator.clipboard.writeText(row.original.id.toString())
        toast.add({
          title: 'Скопировано в буфер обмена',
          description: 'ID результата скопирован в буфер обмена'
        })
      }
    },
    { type: 'separator' },
    {
      label: 'Посмотреть детали результата',
      icon: 'i-lucide-list',
      onSelect() {
        selectedResult.value = row.original
        detailsOpen.value = true
      }
    },
    {
      label: 'Изменить результат',
      icon: 'i-lucide-edit',
      onSelect() {
        selectedResult.value = row.original
        editOpen.value = true
      }
    },
    { type: 'separator' },
    {
      label: 'Удалить результат',
      icon: 'i-lucide-trash',
      color: 'error',
      onSelect() {
        deleteItem(row.original.id)
      }
    }
  ]
}

const deleteItem = async (id: number) => {
  try {
    await apiClient.results.delete(id)
    await refresh()
    toast.add({
      title: 'Успешно',
      description: `Удален ${id} результат`
    })
  } catch (error) {
    toast.add({
      title: 'Ошибка',
      description: 'Ошибка при удалении результата',
      color: 'error'
    })
  }
}

watch(() => statusFilter.value, (newVal) => {
  const statusColumn = table.value?.tableApi?.getColumn('status_id')
  if (!statusColumn) return
  if (newVal === 'all') {
    statusColumn.setFilterValue(undefined)
  } else {
    statusColumn.setFilterValue(newVal)
  }
})

const id = useColumnFilterValue(columnFilters, 'id')

const columns: TableColumn<Results>[] = [
  {
    id: 'select',
    header: ({ table }) =>
      h(UCheckbox, {
        modelValue: table.getIsSomePageRowsSelected() ? 'indeterminate' : table.getIsAllPageRowsSelected(),
        'onUpdate:modelValue': (value: boolean | 'indeterminate') => table.toggleAllPageRowsSelected(!!value),
        ariaLabel: 'Select all'
      }),
    cell: ({ row }) =>
      h(UCheckbox, {
        modelValue: row.getIsSelected(),
        'onUpdate:modelValue': (value: boolean | 'indeterminate') => row.toggleSelected(!!value),
        ariaLabel: 'Select row'
      })
  },
  {
    accessorKey: 'id',
    filterFn: (row, columnId, filterValue) => String(row.getValue(columnId)).includes(String(filterValue).trim()),
    header: ({ column }) => {
      const isSorted = column.getIsSorted()
      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: '№',
        icon: isSorted ? (isSorted === 'asc' ? 'i-lucide-arrow-up-narrow-wide' : 'i-lucide-arrow-down-wide-narrow') : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.id
  },
  {
    accessorKey: 'obr_name',
    header: ({ column }) => {
      const isSorted = column.getIsSorted()
      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'Образец',
        icon: isSorted ? (isSorted === 'asc' ? 'i-lucide-arrow-up-narrow-wide' : 'i-lucide-arrow-down-wide-narrow') : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.obr_name || `#${row.original.obr_id}`
  },
  {
    accessorKey: 'podr_name',
    header: ({ column }) => {
      const isSorted = column.getIsSorted()
      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'Подразделение',
        icon: isSorted ? (isSorted === 'asc' ? 'i-lucide-arrow-up-narrow-wide' : 'i-lucide-arrow-down-wide-narrow') : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.podr_name || `#${row.original.podr_id}`
  },
  {
    accessorKey: 'status_id',
    filterFn: (row, columnId, filterValue) => String(row.getValue(columnId)) === String(filterValue),
    header: ({ column }) => {
      const isSorted = column.getIsSorted()
      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'Статус',
        icon: isSorted ? (isSorted === 'asc' ? 'i-lucide-arrow-up-narrow-wide' : 'i-lucide-arrow-down-wide-narrow') : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => {
      const statusMap = {
        1: { label: row.original.status_name || 'Соответствует', color: 'success' },
        2: { label: row.original.status_name || 'Не соответствует', color: 'error' },
        3: { label: row.original.status_name || 'В процессе', color: 'warning' }
      }
      const statusId = row.original.status_id ?? 0
      const status = statusMap[statusId as keyof typeof statusMap] || { label: row.original.status_name || 'Неизвестно', color: 'neutral' }
      return h(UBadge, { class: 'capitalize', variant: 'subtle', color: status.color }, () => status.label)
    }
  },
  {
    accessorKey: 'simple_status',
    header: ({ column }) => {
      const isSorted = column.getIsSorted()
      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'Завершено',
        icon: isSorted ? (isSorted === 'asc' ? 'i-lucide-arrow-up-narrow-wide' : 'i-lucide-arrow-down-wide-narrow') : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    filterFn: 'equals',
    cell: ({ row }) => {
      const color = row.original.simple_status ? 'success' : 'warning'
      return h(UBadge, { class: 'capitalize', variant: 'subtle', color }, () => row.original.simple_status ? 'Да' : 'Нет')
    }
  },
  {
    accessorKey: 'comment',
    header: ({ column }) => {
      const isSorted = column.getIsSorted()
      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'Примечание',
        icon: isSorted ? (isSorted === 'asc' ? 'i-lucide-arrow-up-narrow-wide' : 'i-lucide-arrow-down-wide-narrow') : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.comment || '-'
  },
  {
    accessorKey: 'recommend',
    header: ({ column }) => {
      const isSorted = column.getIsSorted()
      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'Рекомендации',
        icon: isSorted ? (isSorted === 'asc' ? 'i-lucide-arrow-up-narrow-wide' : 'i-lucide-arrow-down-wide-narrow') : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.recommend || '-'
  },
  {
    accessorKey: 'time_in',
    header: ({ column }) => {
      const isSorted = column.getIsSorted()
      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'Время поступления',
        icon: isSorted ? (isSorted === 'asc' ? 'i-lucide-arrow-up-narrow-wide' : 'i-lucide-arrow-down-wide-narrow') : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.time_in || '-'
  },
  {
    accessorKey: 'time_out',
    header: ({ column }) => {
      const isSorted = column.getIsSorted()
      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'Время выпуска',
        icon: isSorted ? (isSorted === 'asc' ? 'i-lucide-arrow-up-narrow-wide' : 'i-lucide-arrow-down-wide-narrow') : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.time_out || '-'
  },
  {
    id: 'actions',
    cell: ({ row }) => h(
      'div',
      { class: 'text-right' },
      h(
        UDropdownMenu,
        {
          content: { align: 'end' },
          items: getResultRowItems(row)
        },
        () => h(UButton, {
          icon: 'i-lucide-ellipsis-vertical',
          color: 'neutral',
          variant: 'ghost',
          class: 'ml-auto'
        })
      )
    )
  }
]
</script>

<template>
  <UDashboardPanel id="results">
    <template #header>
      <UDashboardNavbar title="Результаты">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>

        <template #right>
          <ResultsAddModal />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-wrap items-center justify-between gap-1.5">
        <div class="flex flex-wrap items-end gap-1.5">
          <UInput v-model="id" class="max-w-sm" icon="i-lucide-search" placeholder="Поиск номера" />
        </div>

        <div class="flex flex-wrap items-end gap-1.5">
          <ResultsDeleteModal
            :count="table?.tableApi?.getFilteredSelectedRowModel().rows.length"
            :ids="table?.tableApi?.getFilteredSelectedRowModel().rows.map((row: Row<Results>) => row.original.id)"
            @deleted="refreshResultsData"
          >
            <UButton
              v-if="table?.tableApi?.getFilteredSelectedRowModel().rows.length"
              label="Delete"
              color="error"
              variant="subtle"
              icon="i-lucide-trash"
            >
              <template #trailing>
                <UKbd>{{ table?.tableApi?.getFilteredSelectedRowModel().rows.length }}</UKbd>
              </template>
            </UButton>
          </ResultsDeleteModal>

          <div class="flex flex-col gap-1">
            <span class="text-xs font-medium text-muted">Статус</span>
            <USelect
              v-model="statusFilter"
              :items="[
                { label: 'Все', value: 'all' },
                { label: 'Соответствует', value: '1' },
                { label: 'Не соответствует', value: '2' },
                { label: 'В процессе', value: '3' }
              ]"
              :ui="{ trailingIcon: 'group-data-[state=open]:rotate-180 transition-transform duration-200' }"
              placeholder="Фильтр по статусу"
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
            <UButton label="Display" color="neutral" variant="outline" trailing-icon="i-lucide-settings-2" />
          </UDropdownMenu>
        </div>
      </div>

      <UTable
        ref="table"
        v-model:column-filters="columnFilters"
        v-model:column-visibility="columnVisibility"
        v-model:row-selection="rowSelection"
        v-model:pagination="pagination"
        :pagination-options="{ getPaginationRowModel: getPaginationRowModel() }"
        class="shrink-0"
        :data="results"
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

      <ResultsDetailModal v-model:open="detailsOpen" :result="selectedResult" />
      <ResultsEditModal v-model:open="editOpen" :result="selectedResult" @updated="refreshResultsData" />

      <div class="mt-auto flex items-center justify-between gap-3 border-t border-default pt-4">
        <div class="text-sm text-muted">
          {{ table?.tableApi?.getFilteredSelectedRowModel().rows.length || 0 }} of
          {{ table?.tableApi?.getFilteredRowModel().rows.length || 0 }} row(s) selected.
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
