<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import { upperFirst } from 'scule'
import { getPaginationRowModel } from '@tanstack/table-core'
import type { Row } from '@tanstack/table-core'
import type { ApiListResponse } from '~/types/api'
import type { Users, UserTypes } from '~/types'
import UsersAddModal from '~/components/users/AddModal.vue'
import UsersDeleteModal from '~/components/users/DeleteModal.vue'
import UsersDetailModal from '~/components/users/DetailModal.vue'
import UsersEditModal from '~/components/users/EditModal.vue'

definePageMeta({
  middleware: () => {
    const { user } = useAuth()

    if (user.value?.role?.name !== 'администратор') {
      return navigateTo('/')
    }
  }
})

const UButton = resolveComponent('UButton')
const UBadge = resolveComponent('UBadge')
const UDropdownMenu = resolveComponent('UDropdownMenu')
const UCheckbox = resolveComponent('UCheckbox')

const toast = useToast()
const table = useTemplateRef('table')
const apiClient = useApiClient()

const columnFilters = ref([{ id: 'id', value: '' }])
const columnVisibility = ref({
  email: false,
  user_type_rights: false,
  created_at: false,
  updated_at: false
})
const rowSelection = ref({ 1: true })
const roleFilter = ref('all')
const pagination = ref({
  pageIndex: 0,
  pageSize: 10
})

const { data, status, refresh } = await useAsyncData<ApiListResponse<Users>>('users', async () => {
  const api = useApiClient()
  return await api.users.getAll()
})

const { data: userTypesData } = await useAsyncData<ApiListResponse<UserTypes>>('user-types-users-page', async () => {
  const api = useApiClient()
  return await api.userTypes.getAll()
})

const users = computed(() => data.value?.data ?? [])
const roleFilterItems = computed(() => [
  { label: 'Все', value: 'all' },
  ...(userTypesData.value?.data ?? []).map((item: UserTypes) => ({
    label: item.name,
    value: String(item.id)
  }))
])

async function refreshUsersData() {
  await refresh()
  rowSelection.value = { 1: true }
}

const detailsOpen = ref(false)
const editOpen = ref(false)
const selectedUser = ref<Users | null>(null)

function getUserRowItems(row: Row<Users>) {
  return [
    {
      type: 'label',
      label: 'Действия'
    },
    {
      label: 'Скопировать ID пользователя',
      icon: 'i-lucide-copy',
      onSelect() {
        navigator.clipboard.writeText(row.original.id.toString())
        toast.add({
          title: 'Скопировано в буфер обмена',
          description: 'ID пользователя скопирован в буфер обмена'
        })
      }
    },
    {
      type: 'separator'
    },
    {
      label: 'Посмотреть детали пользователя',
      icon: 'i-lucide-list',
      onSelect() {
        selectedUser.value = row.original
        detailsOpen.value = true
      }
    },
    {
      label: 'Изменить пользователя',
      icon: 'i-lucide-edit',
      onSelect() {
        selectedUser.value = row.original
        editOpen.value = true
      }
    },
    {
      type: 'separator'
    },
    {
      label: 'Удалить пользователя',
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
    await apiClient.users.delete(id)
    await refresh()

    toast.add({
      title: 'Успешно',
      description: `Удален пользователь #${id}`
    })
  } catch (error) {
    toast.add({
      title: 'Ошибка',
      description: 'Ошибка при удалении пользователя',
      color: 'error'
    })
  }
}

watch(() => roleFilter.value, (newVal) => {
  const roleColumn = table.value?.tableApi?.getColumn('user_type_id')
  if (!roleColumn) return

  if (newVal === 'all') {
    roleColumn.setFilterValue(undefined)
  } else {
    roleColumn.setFilterValue(newVal)
  }
})

const id = useColumnFilterValue(columnFilters, 'id')

const columns: TableColumn<Users>[] = [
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
    accessorKey: 'full_name',
    header: ({ column }) => {
      const isSorted = column.getIsSorted()

      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'ФИО',
        icon: isSorted
          ? isSorted === 'asc'
            ? 'i-lucide-arrow-up-narrow-wide'
            : 'i-lucide-arrow-down-wide-narrow'
          : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.full_name || '—'
  },
  {
    accessorKey: 'username',
    header: ({ column }) => {
      const isSorted = column.getIsSorted()

      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'Логин',
        icon: isSorted
          ? isSorted === 'asc'
            ? 'i-lucide-arrow-up-narrow-wide'
            : 'i-lucide-arrow-down-wide-narrow'
          : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.username
  },
  {
    accessorKey: 'user_cod',
    header: ({ column }) => {
      const isSorted = column.getIsSorted()

      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'Код оператора',
        icon: isSorted
          ? isSorted === 'asc'
            ? 'i-lucide-arrow-up-narrow-wide'
            : 'i-lucide-arrow-down-wide-narrow'
          : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.user_cod || '—'
  },
  {
    accessorKey: 'user_type_id',
    filterFn: (row, columnId, filterValue) => String(row.getValue(columnId)) === String(filterValue),
    header: ({ column }) => {
      const isSorted = column.getIsSorted()

      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'Тип оператора',
        icon: isSorted
          ? isSorted === 'asc'
            ? 'i-lucide-arrow-up-narrow-wide'
            : 'i-lucide-arrow-down-wide-narrow'
          : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.user_type_name || `#${row.original.user_type_id}`
  },
  {
    accessorKey: 'podr_name',
    header: ({ column }) => {
      const isSorted = column.getIsSorted()

      return h(UButton, {
        color: 'neutral',
        variant: 'ghost',
        label: 'Подразделение',
        icon: isSorted
          ? isSorted === 'asc'
            ? 'i-lucide-arrow-up-narrow-wide'
            : 'i-lucide-arrow-down-wide-narrow'
          : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    },
    cell: ({ row }) => row.original.podr_name || '—'
  },
  {
    accessorKey: 'reg',
    header: 'Регистратор',
    cell: ({ row }) => h(UBadge, { color: row.original.reg ? 'success' : 'neutral', variant: 'subtle' }, () => row.original.reg ? 'Да' : 'Нет')
  },
  {
    accessorKey: 'center',
    header: 'Центр',
    cell: ({ row }) => h(UBadge, { color: row.original.center ? 'success' : 'neutral', variant: 'subtle' }, () => row.original.center ? 'Да' : 'Нет')
  },
  {
    accessorKey: 'lab',
    header: 'Лаборатория',
    cell: ({ row }) => h(UBadge, { color: row.original.lab ? 'success' : 'neutral', variant: 'subtle' }, () => row.original.lab ? 'Да' : 'Нет')
  },
  {
    accessorKey: 'email',
    header: 'Email',
    cell: ({ row }) => row.original.email || '—'
  },
  {
    accessorKey: 'user_type_rights',
    header: 'Права',
    cell: ({ row }) => row.original.user_type_rights || '—'
  },
  {
    accessorKey: 'created_at',
    header: 'Создан',
    cell: ({ row }) => row.original.created_at || '—'
  },
  {
    accessorKey: 'updated_at',
    header: 'Обновлён',
    cell: ({ row }) => row.original.updated_at || '—'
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
          items: getUserRowItems(row)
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
  <UDashboardPanel id="users">
    <template #header>
      <UDashboardNavbar title="Пользователи">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>

        <template #right>
          <UsersAddModal />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-wrap items-center justify-between gap-1.5">
        <div class="flex flex-wrap items-end gap-1.5">
          <UInput v-model="id" class="max-w-sm" icon="i-lucide-search" placeholder="Поиск номера" />
        </div>

        <div class="flex flex-wrap items-end gap-1.5">
          <UsersDeleteModal
            :count="table?.tableApi?.getFilteredSelectedRowModel().rows.length"
            :ids="table?.tableApi?.getFilteredSelectedRowModel().rows.map((row: Row<Users>) => row.original.id)"
            @deleted="refreshUsersData"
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
          </UsersDeleteModal>

          <div class="flex flex-col gap-1">
            <span class="text-xs font-medium text-muted">Тип оператора</span>
            <USelect v-model="roleFilter" :items="roleFilterItems" class="min-w-40" />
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
        :data="users"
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

      <UsersDetailModal v-model:open="detailsOpen" :user="selectedUser" />
      <UsersEditModal v-model:open="editOpen" :user="selectedUser" @updated="refreshUsersData" />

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
