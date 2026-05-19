<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import { upperFirst } from 'scule'
import { getPaginationRowModel } from '@tanstack/table-core'
import type { Row } from '@tanstack/table-core'
import type { ApiListResponse } from '~/types/api'
import type { Sandoctors } from '~/types'
import SandoctorsAddModal from '~/components/sandoctors/AddModal.vue'
import SandoctorsDeleteModal from '~/components/sandoctors/DeleteModal.vue'
import SandoctorsDetailModal from '~/components/sandoctors/DetailModal.vue'
import SandoctorsEditModal from '~/components/sandoctors/EditModal.vue'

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
  user_id: false,
  created: false,
  modified: false
})
const rowSelection = ref({ 1: true })
const pagination = ref({
  pageIndex: 0,
  pageSize: 10
})

const { data, status, refresh } = await useAsyncData<ApiListResponse<Sandoctors>>('sandoctors', async () => {
  const api = useApiClient()
  return await api.sandoctors.getAll()
})

const sandoctors = computed(() => data.value?.data ?? [])

async function refreshSandoctorsData() {
  await refresh()
  rowSelection.value = { 1: true }
}

const detailsOpen = ref(false)
const editOpen = ref(false)
const selectedSandoctor = ref<Sandoctors | null>(null)

function getSandoctorRowItems(row: Row<Sandoctors>) {
  return [
    {
      type: 'label',
      label: 'Действия'
    },
    {
      label: 'Скопировать ID врача',
      icon: 'i-lucide-copy',
      onSelect() {
        navigator.clipboard.writeText(row.original.id.toString())
        toast.add({
          title: 'Скопировано в буфер обмена',
          description: 'ID санитарного врача скопирован в буфер обмена'
        })
      }
    },
    {
      type: 'separator'
    },
    {
      label: 'Посмотреть детали врача',
      icon: 'i-lucide-list',
      onSelect() {
        selectedSandoctor.value = row.original
        detailsOpen.value = true
      }
    },
    {
      label: 'Изменить запись',
      icon: 'i-lucide-edit',
      onSelect() {
        selectedSandoctor.value = row.original
        editOpen.value = true
      }
    },
    {
      type: 'separator'
    },
    {
      label: 'Удалить запись',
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
    await apiClient.sandoctors.delete(id)
    await refresh()

    toast.add({
      title: 'Успешно',
      description: `Удалена запись врача #${id}`
    })
  } catch (error) {
    toast.add({
      title: 'Ошибка',
      description: 'Ошибка при удалении записи',
      color: 'error'
    })
  }
}

const id = useColumnFilterValue(columnFilters, 'id')

const name = computed({
  get: (): string => {
    const filter = columnFilters.value.find(filter => filter.id === 'name')
    return typeof filter?.value === 'string' ? filter.value : ''
  },
  set: (value: string) => {
    const normalizedValue = value.trim()
    const nextFilters = columnFilters.value.filter(filter => filter.id !== 'name')

    if (normalizedValue) {
      nextFilters.push({ id: 'name', value: normalizedValue })
    }

    const idFilter = columnFilters.value.find(filter => filter.id === 'id')
    if (idFilter && typeof idFilter.value === 'string' && idFilter.value.trim()) {
      nextFilters.push(idFilter)
    }

    columnFilters.value = nextFilters
  }
})

const columns: TableColumn<Sandoctors>[] = [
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
        icon: isSorted
          ? isSorted === 'asc'
            ? 'i-lucide-arrow-up-narrow-wide'
            : 'i-lucide-arrow-down-wide-narrow'
          : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.id
  },
  {
    accessorKey: 'name',
    filterFn: (row, columnId, filterValue) =>
      String(row.getValue(columnId)).toLowerCase().includes(String(filterValue).trim().toLowerCase()),
    header: ({ column }) => {
      const isSorted = column.getIsSorted()

      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'Краткое имя',
        icon: isSorted
          ? isSorted === 'asc'
            ? 'i-lucide-arrow-up-narrow-wide'
            : 'i-lucide-arrow-down-wide-narrow'
          : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.name
  },
  {
    accessorKey: 'name_full',
    header: ({ column }) => {
      const isSorted = column.getIsSorted()

      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'Полное имя',
        icon: isSorted
          ? isSorted === 'asc'
            ? 'i-lucide-arrow-up-narrow-wide'
            : 'i-lucide-arrow-down-wide-narrow'
          : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.name_full || '—'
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
    cell: ({ row }) => h(
      'div',
      { class: 'text-right' },
      h(
        UDropdownMenu,
        {
          content: { align: 'end' },
          items: getSandoctorRowItems(row)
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
  <UDashboardPanel id="sandoctors">
    <template #header>
      <UDashboardNavbar title="Санитарные врачи">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>

        <template #right>
          <SandoctorsAddModal />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-wrap items-center justify-between gap-1.5">
        <div class="flex flex-wrap items-end gap-1.5">
          <UInput v-model="id" class="max-w-sm" icon="i-lucide-search" placeholder="Поиск по ID" />
          <UInput v-model="name" class="max-w-sm" icon="i-lucide-search" placeholder="Поиск по имени" />
        </div>

        <div class="flex flex-wrap items-end gap-1.5">
          <SandoctorsDeleteModal
            :count="table?.tableApi?.getFilteredSelectedRowModel().rows.length"
            :ids="table?.tableApi?.getFilteredSelectedRowModel().rows.map((row: Row<Sandoctors>) => row.original.id)"
            @deleted="refreshSandoctorsData"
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
          </SandoctorsDeleteModal>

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
        :data="sandoctors"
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

      <SandoctorsDetailModal v-model:open="detailsOpen" :sandoctor="selectedSandoctor" />
      <SandoctorsEditModal v-model:open="editOpen" :sandoctor="selectedSandoctor" @updated="refreshSandoctorsData" />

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
