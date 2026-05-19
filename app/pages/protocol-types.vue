<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import { upperFirst } from 'scule'
import { getPaginationRowModel } from '@tanstack/table-core'
import type { Row } from '@tanstack/table-core'
import type { ApiListResponse } from '~/types/api'
import type { ProtocolTypes } from '~/types'
import ProtocolTypesAddModal from '~/components/protocol-types/AddModal.vue'
import ProtocolTypesDeleteModal from '~/components/protocol-types/DeleteModal.vue'
import ProtocolTypesDetailModal from '~/components/protocol-types/DetailModal.vue'
import ProtocolTypesEditModal from '~/components/protocol-types/EditModal.vue'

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
  user_id: false,
  created: false,
  modified: false
})
const rowSelection = ref({ 1: true })
const pagination = ref({
  pageIndex: 0,
  pageSize: 10
})

const { data, status, refresh } = await useAsyncData<ApiListResponse<ProtocolTypes>>('protocol-types', async () => {
  return await apiClient.protocolTypes.getAll()
})

const protocolTypes = computed(() => data.value?.data ?? [])

async function refreshProtocolTypesData() {
  await refresh()
  rowSelection.value = { 1: true }
}

const detailsOpen = ref(false)
const editOpen = ref(false)
const selectedProtocolType = ref<ProtocolTypes | null>(null)

function getRowItems(row: Row<ProtocolTypes>) {
  return [
    { type: 'label', label: 'Действия' },
    {
      label: 'Скопировать ID типа',
      icon: 'i-lucide-copy',
      onSelect() {
        navigator.clipboard.writeText(row.original.id.toString())
        toast.add({
          title: 'Скопировано в буфер обмена',
          description: 'ID типа протокола скопирован в буфер обмена'
        })
      }
    },
    { type: 'separator' },
    {
      label: 'Посмотреть детали типа',
      icon: 'i-lucide-list',
      onSelect() {
        selectedProtocolType.value = row.original
        detailsOpen.value = true
      }
    },
    {
      label: 'Изменить тип',
      icon: 'i-lucide-edit',
      onSelect() {
        selectedProtocolType.value = row.original
        editOpen.value = true
      }
    },
    { type: 'separator' },
    {
      label: 'Удалить тип',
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
    await apiClient.protocolTypes.delete(id)
    await refresh()

    toast.add({
      title: 'Успешно',
      description: `Удалён тип протокола #${id}`
    })
  } catch {
    toast.add({
      title: 'Ошибка',
      description: 'Ошибка при удалении типа протокола',
      color: 'error'
    })
  }
}

const id = useColumnFilterValue(columnFilters, 'id')
const name = useColumnFilterValue(columnFilters, 'name')

const columns: TableColumn<ProtocolTypes>[] = [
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
  <UDashboardPanel id="protocol-types">
    <template #header>
      <UDashboardNavbar title="Типы протоколов">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>

        <template #right>
          <ProtocolTypesAddModal />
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
          <ProtocolTypesDeleteModal
            :count="table?.tableApi?.getFilteredSelectedRowModel().rows.length"
            :ids="table?.tableApi?.getFilteredSelectedRowModel().rows.map((row: Row<ProtocolTypes>) => row.original.id)"
            @deleted="refreshProtocolTypesData"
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
          </ProtocolTypesDeleteModal>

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
        :data="protocolTypes"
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

      <ProtocolTypesDetailModal v-model:open="detailsOpen" :protocol-type="selectedProtocolType" />
      <ProtocolTypesEditModal v-model:open="editOpen" :protocol-type="selectedProtocolType" @updated="refreshProtocolTypesData" />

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
