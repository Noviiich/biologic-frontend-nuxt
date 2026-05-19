<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import { upperFirst } from 'scule'
import { getPaginationRowModel } from '@tanstack/table-core'
import type { Row } from '@tanstack/table-core'
import type { ApiListResponse } from '~/types/api'
import type { Podrs } from '~/types'
import PodrsAddModal from '~/components/podrs/AddModal.vue'
import PodrsDeleteModal from '~/components/podrs/DeleteModal.vue'
import PodrsDetailModal from '~/components/podrs/DetailModal.vue'
import PodrsEditModal from '~/components/podrs/EditModal.vue'

const UButton = resolveComponent('UButton')
const UDropdownMenu = resolveComponent('UDropdownMenu')
const UCheckbox = resolveComponent('UCheckbox')

const toast = useToast()
const table = useTemplateRef('table')
const apiClient = useApiClient()

const columnFilters = ref([
  { id: 'id', value: '' },
  { id: 'name', value: '' }
])
const columnVisibility = ref({
  created: false,
  modified: false
})
const rowSelection = ref({ 1: true })
const pagination = ref({
  pageIndex: 0,
  pageSize: 10
})

const { data, status, refresh } = await useAsyncData<ApiListResponse<Podrs>>('podrs', async () => {
  return await apiClient.podrs.getAll()
})

const podrs = computed(() => data.value?.data ?? [])

async function refreshPodrsData() {
  await refresh()
  rowSelection.value = { 1: true }
}

const detailsOpen = ref(false)
const editOpen = ref(false)
const selectedPodr = ref<Podrs | null>(null)
const id = useColumnFilterValue(columnFilters, 'id')
const name = useColumnFilterValue(columnFilters, 'name')
const sortableHeader = useSortableHeader()

function getPodrRowItems(row: Row<Podrs>) {
  return [
    {
      type: 'label',
      label: 'Действия'
    },
    {
      label: 'Скопировать ID подразделения',
      icon: 'i-lucide-copy',
      onSelect() {
        navigator.clipboard.writeText(row.original.id.toString())
        toast.add({
          title: 'Скопировано в буфер обмена',
          description: 'ID подразделения скопирован в буфер обмена'
        })
      }
    },
    {
      type: 'separator'
    },
    {
      label: 'Посмотреть детали подразделения',
      icon: 'i-lucide-list',
      onSelect() {
        selectedPodr.value = row.original
        detailsOpen.value = true
      }
    },
    {
      label: 'Изменить подразделение',
      icon: 'i-lucide-edit',
      onSelect() {
        selectedPodr.value = row.original
        editOpen.value = true
      }
    },
    {
      type: 'separator'
    },
    {
      label: 'Удалить подразделение',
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
    await apiClient.podrs.delete(id)
    await refresh()

    toast.add({
      title: 'Успешно',
      description: `Удалено подразделение #${id}`
    })
  } catch (error) {
    toast.add({
      title: 'Ошибка',
      description: 'Ошибка при удалении подразделения',
      color: 'error'
    })
  }
}

const columns: TableColumn<Podrs>[] = [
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
    header: sortableHeader('№'),
    cell: ({ row }) => row.original.id
  },
  {
    accessorKey: 'name',
    filterFn: (row, columnId, filterValue) =>
      String(row.getValue(columnId)).toLowerCase().includes(String(filterValue).trim().toLowerCase()),
    header: sortableHeader('Название'),
    cell: ({ row }) => row.original.name
  },
  {
    accessorKey: 'podr_cod',
    header: sortableHeader('Код'),
    cell: ({ row }) => row.original.podr_cod || '—'
  },
  {
    accessorKey: 'name_full',
    header: sortableHeader('Полное название'),
    cell: ({ row }) => row.original.name_full || '—'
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
    cell: ({ row }) => h(
      'div',
      { class: 'text-right' },
      h(
        UDropdownMenu,
        {
          content: { align: 'end' },
          items: getPodrRowItems(row)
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
  <UDashboardPanel id="podrs">
    <template #header>
      <UDashboardNavbar title="Подразделения">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>

        <template #right>
          <PodrsAddModal />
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
          <PodrsDeleteModal
            :count="table?.tableApi?.getFilteredSelectedRowModel().rows.length"
            :ids="table?.tableApi?.getFilteredSelectedRowModel().rows.map((row: Row<Podrs>) => row.original.id)"
            @deleted="refreshPodrsData"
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
          </PodrsDeleteModal>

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
        :data="podrs"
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

      <PodrsDetailModal v-model:open="detailsOpen" :podr="selectedPodr" />
      <PodrsEditModal v-model:open="editOpen" :podr="selectedPodr" @updated="refreshPodrsData" />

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
