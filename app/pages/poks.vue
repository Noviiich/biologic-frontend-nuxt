<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import { upperFirst } from 'scule'
import { getPaginationRowModel } from '@tanstack/table-core'
import type { Row } from '@tanstack/table-core'
import type { ApiListResponse } from '~/types/api'
import type { ObrTypes, Podrs, Poks } from '~/types'
import PoksAddModal from '~/components/poks/AddModal.vue'
import PoksDeleteModal from '~/components/poks/DeleteModal.vue'
import PoksDetailModal from '~/components/poks/DetailModal.vue'
import PoksEditModal from '~/components/poks/EditModal.vue'

const UButton = resolveComponent('UButton')
const UDropdownMenu = resolveComponent('UDropdownMenu')
const UCheckbox = resolveComponent('UCheckbox')

const toast = useToast()
const table = useTemplateRef('table')
const apiClient = useApiClient()
const sortableHeader = useSortableHeader()

const columnFilters = ref([
  { id: 'id', value: '' },
  { id: 'name', value: '' }
])
const columnVisibility = ref({
  obr_type_id: false,
  user_id: false,
  created: false,
  modified: false,
  default_text: false,
  comment: false
})
const rowSelection = ref({ 1: true })
const pagination = ref({
  pageIndex: 0,
  pageSize: 10
})

const { data, status, refresh } = await useAsyncData<ApiListResponse<Poks>>('poks', async () => {
  return await apiClient.poks.getAll()
})

const { data: podrsData } = await useAsyncData<ApiListResponse<Podrs>>('podrs-poks-page', async () => {
  return await apiClient.podrs.getAll()
})

const { data: obrTypesData } = await useAsyncData<ApiListResponse<ObrTypes>>('obr-types-poks-page', async () => {
  return await apiClient.obrTypes.getAll()
})

const poks = computed(() => data.value?.data ?? [])
const podrsMap = computed(() => Object.fromEntries((podrsData.value?.data ?? []).map(item => [item.id, item.name])))
const obrTypesMap = computed(() => Object.fromEntries((obrTypesData.value?.data ?? []).map(item => [item.id, item.name])))

async function refreshPoksData() {
  await refresh()
  rowSelection.value = { 1: true }
}

const detailsOpen = ref(false)
const editOpen = ref(false)
const selectedPok = ref<Poks | null>(null)

function getRowItems(row: Row<Poks>) {
  return [
    { type: 'label', label: 'Действия' },
    {
      label: 'Скопировать ID показателя',
      icon: 'i-lucide-copy',
      onSelect() {
        navigator.clipboard.writeText(row.original.id.toString())
        toast.add({
          title: 'Скопировано в буфер обмена',
          description: 'ID показателя скопирован в буфер обмена'
        })
      }
    },
    { type: 'separator' },
    {
      label: 'Посмотреть детали показателя',
      icon: 'i-lucide-list',
      onSelect() {
        selectedPok.value = row.original
        detailsOpen.value = true
      }
    },
    {
      label: 'Изменить показатель',
      icon: 'i-lucide-edit',
      onSelect() {
        selectedPok.value = row.original
        editOpen.value = true
      }
    },
    { type: 'separator' },
    {
      label: 'Удалить показатель',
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
    await apiClient.poks.delete(id)
    await refresh()

    toast.add({
      title: 'Успешно',
      description: `Удалён показатель #${id}`
    })
  } catch {
    toast.add({
      title: 'Ошибка',
      description: 'Ошибка при удалении показателя',
      color: 'error'
    })
  }
}

const id = useColumnFilterValue(columnFilters, 'id')
const name = useColumnFilterValue(columnFilters, 'name')

const columns: TableColumn<Poks>[] = [
  {
    id: 'select',
    header: ({ table }) => h(UCheckbox, {
      modelValue: table.getIsSomePageRowsSelected() ? 'indeterminate' : table.getIsAllPageRowsSelected(),
      'onUpdate:modelValue': (value: boolean | 'indeterminate') => table.toggleAllPageRowsSelected(!!value),
      ariaLabel: 'Select all'
    }),
    cell: ({ row }) => h(UCheckbox, {
      modelValue: row.getIsSelected(),
      'onUpdate:modelValue': (value: boolean | 'indeterminate') => row.toggleSelected(!!value),
      ariaLabel: 'Select row'
    })
  },
  {
    accessorKey: 'id',
    filterFn: (row, columnId, filterValue) => String(row.getValue(columnId)).includes(String(filterValue).trim()),
    header: sortableHeader('№'),
    cell: ({ row }) => row.original.id
  },
  {
    accessorKey: 'name',
    filterFn: (row, columnId, filterValue) => String(row.getValue(columnId)).toLowerCase().includes(String(filterValue).trim().toLowerCase()),
    header: sortableHeader('Название'),
    cell: ({ row }) => row.original.name
  },
  {
    accessorKey: 'podr_id',
    header: sortableHeader('Подразделение'),
    cell: ({ row }) => podrsMap.value[row.original.podr_id] || row.original.podr_id
  },
  {
    accessorKey: 'obr_type_id',
    header: sortableHeader('Тип образца'),
    cell: ({ row }) => row.original.obr_type_id ? (obrTypesMap.value[row.original.obr_type_id] || row.original.obr_type_id) : '—'
  },
  {
    accessorKey: 'edizm',
    header: sortableHeader('Ед. изм.'),
    cell: ({ row }) => row.original.edizm
  },
  {
    accessorKey: 'norm',
    header: sortableHeader('Норма'),
    cell: ({ row }) => row.original.norm || '—'
  },
  {
    accessorKey: 'norm_value',
    header: sortableHeader('Значение нормы'),
    cell: ({ row }) => row.original.norm_value
  },
  {
    accessorKey: 'default_text',
    header: sortableHeader('Текст по умолчанию'),
    cell: ({ row }) => row.original.default_text || '—'
  },
  {
    accessorKey: 'comment',
    header: sortableHeader('Комментарий'),
    cell: ({ row }) => row.original.comment || '—'
  },
  {
    accessorKey: 'user_id',
    header: 'Пользователь',
    cell: ({ row }) => row.original.user_id || '—'
  },
  {
    accessorKey: 'created',
    header: 'Создан',
    cell: ({ row }) => row.original.created || '—'
  },
  {
    accessorKey: 'modified',
    header: 'Изменён',
    cell: ({ row }) => row.original.modified || '—'
  },
  {
    id: 'actions',
    cell: ({ row }) => h('div', { class: 'text-right' }, h(UDropdownMenu, {
      content: { align: 'end' },
      items: getRowItems(row)
    }, () => h(UButton, {
      icon: 'i-lucide-ellipsis-vertical',
      color: 'neutral',
      variant: 'ghost',
      class: 'ml-auto'
    })))
  }
]
</script>

<template>
  <UDashboardPanel id="poks">
    <template #header>
      <UDashboardNavbar title="Показатели">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>

        <template #right>
          <PoksAddModal />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-wrap items-center justify-between gap-1.5">
        <div class="flex flex-wrap items-end gap-1.5">
          <UInput v-model="id" class="max-w-sm" icon="i-lucide-search" placeholder="Поиск по ID" />
          <UInput v-model="name" class="max-w-sm" icon="i-lucide-search" placeholder="Поиск по названию" />
        </div>

        <div class="flex flex-wrap items-end gap-1.5">
          <PoksDeleteModal
            :count="table?.tableApi?.getFilteredSelectedRowModel().rows.length"
            :ids="table?.tableApi?.getFilteredSelectedRowModel().rows.map((row: Row<Poks>) => row.original.id)"
            @deleted="refreshPoksData"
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
          </PoksDeleteModal>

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
        :data="poks"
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

      <PoksDetailModal v-model:open="detailsOpen" :pok="selectedPok" />
      <PoksEditModal v-model:open="editOpen" :pok="selectedPok" @updated="refreshPoksData" />

      <div class="mt-auto flex items-center justify-between gap-3 border-t border-default pt-4">
        <div class="text-sm text-muted">
          {{ table?.tableApi?.getFilteredSelectedRowModel().rows.length || 0 }} of
          {{ table?.tableApi?.getFilteredRowModel().rows.length || 0 }} row(s) selected.
        </div>

        <UPagination
          :default-page="(table?.tableApi?.getState().pagination.pageIndex || 0) + 1"
          :items-per-page="table?.tableApi?.getState().pagination.pageSize"
          :total="table?.tableApi?.getFilteredRowModel().rows.length"
          @update:page="(p: number) => table?.tableApi?.setPageIndex(p - 1)"
        />
      </div>
    </template>
  </UDashboardPanel>
</template>
