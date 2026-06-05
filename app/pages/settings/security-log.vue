<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { ApiListResponse } from '~/types/api'
import type { SecurityEvent } from '~/types'

definePageMeta({
  middleware: () => {
    const { user } = useAuth()

    if (user.value?.role?.name !== 'администратор') {
      return navigateTo('/settings')
    }
  }
})

type SecurityEventsMeta = {
  total?: number
  page?: number
  per_page?: number
  total_pages?: number
}

const UBadge = resolveComponent('UBadge')
const UButton = resolveComponent('UButton')
const api = useApiClient()
const toast = useToast()
const { parseApiDate } = useApiDateParser()

const page = ref(1)
const perPage = ref(25)
const search = ref('')
const appliedSearch = ref('')
const eventFilter = ref('all')

const eventItems = [{
  label: 'Все события',
  value: 'all'
}, {
  label: 'Входы',
  value: 'login_success'
}, {
  label: 'Неудачные входы',
  value: 'login_failed'
}, {
  label: 'Выходы',
  value: 'logout'
}, {
  label: 'Смена пароля',
  value: 'password_changed'
}, {
  label: 'Создание',
  value: 'create'
}, {
  label: 'Изменение',
  value: 'update'
}, {
  label: 'Удаление',
  value: 'delete'
}]

const eventLabels: Record<string, string> = {
  login_success: 'Вход',
  login_failed: 'Неудачный вход',
  logout: 'Выход',
  password_changed: 'Смена пароля',
  password_change_failed: 'Ошибка смены пароля',
  create: 'Создание',
  create_failed: 'Ошибка создания',
  update: 'Изменение',
  update_failed: 'Ошибка изменения',
  delete: 'Удаление',
  delete_failed: 'Ошибка удаления',
  api_action: 'Действие',
  api_action_failed: 'Ошибка действия'
}

const entityLabels: Record<string, string> = {
  users: 'Пользователи',
  obrs: 'Образцы',
  naprs: 'Направления',
  protocols: 'Протоколы',
  results: 'Результаты',
  tests: 'Тесты',
  poks: 'Показатели',
  targets: 'Цели',
  podrs: 'Подразделения',
  sandoctors: 'Санитарные врачи',
  resobjects: 'Объекты',
  'obr-types': 'Типы образцов',
  'obr-targets': 'Цели образцов',
  'protocol-types': 'Типы протоколов',
  zakls: 'Заключения',
  statuses: 'Статусы',
  'user-types': 'Типы пользователей'
}

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'medium',
  timeStyle: 'short'
})

const { data, status, error, refresh } = await useAsyncData<ApiListResponse<SecurityEvent>>(
  'security-events',
  async () => {
    const query: Record<string, string | number> = {
      page: page.value,
      per_page: perPage.value
    }

    if (appliedSearch.value) {
      query.search = appliedSearch.value
    }

    if (eventFilter.value !== 'all') {
      query.event = eventFilter.value
    }

    return await api.securityEvents.getAll(query)
  },
  {
    watch: [page, perPage, appliedSearch, eventFilter]
  }
)

const events = computed(() => data.value?.data ?? [])
const meta = computed(() => data.value?.meta as SecurityEventsMeta | undefined)
const total = computed(() => meta.value?.total ?? events.value.length)
const totalPages = computed(() => meta.value?.total_pages ?? 1)

watch(eventFilter, () => {
  page.value = 1
})

function applySearch() {
  page.value = 1
  appliedSearch.value = search.value.trim()
}

function resetFilters() {
  search.value = ''
  appliedSearch.value = ''
  eventFilter.value = 'all'
  page.value = 1
}

async function refreshEvents() {
  try {
    await refresh()
  } catch {
    toast.add({
      title: 'Ошибка',
      description: 'Не удалось обновить журнал безопасности.',
      color: 'error'
    })
  }
}

function formatDate(value?: string | null) {
  const parsed = parseApiDate(value)

  if (!parsed) {
    return value || '—'
  }

  return dateFormatter.format(parsed)
}

function getEventLabel(event: string) {
  return eventLabels[event] || event
}

function getEntityLabel(entity?: string | null) {
  if (!entity) {
    return '—'
  }

  return entityLabels[entity] || entity
}

function getEventColor(event: string) {
  if (event.includes('failed')) return 'error'
  if (event.includes('login') || event.includes('password')) return 'warning'
  if (event === 'delete') return 'error'
  if (event === 'create') return 'success'
  if (event === 'update') return 'info'

  return 'neutral'
}

function getStatusColor(statusCode?: number | null) {
  if (!statusCode) return 'neutral'
  if (statusCode >= 400) return 'error'
  if (statusCode >= 300) return 'warning'

  return 'success'
}

function getDetailsSummary(details?: Record<string, unknown> | null) {
  if (!details) {
    return '—'
  }

  const reason = typeof details.reason === 'string' ? details.reason : null
  const message = typeof details.message === 'string' ? details.message : null
  const action = typeof details.action === 'string' ? details.action : null

  if (message) return message
  if (reason) return `Причина: ${reason}`
  if (action) return `Действие: ${action}`

  return JSON.stringify(details)
}

const columns: TableColumn<SecurityEvent>[] = [{
  accessorKey: 'created_at',
  header: ({ column }) => {
    const isSorted = column.getIsSorted()

    return h(UButton, {
      color: 'neutral',
      variant: 'ghost',
      label: 'Дата',
      icon: isSorted
        ? isSorted === 'asc'
          ? 'i-lucide-arrow-up-narrow-wide'
          : 'i-lucide-arrow-down-wide-narrow'
        : 'i-lucide-arrow-up-down',
      class: '-mx-2.5',
      onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
    })
  },
  cell: ({ row }) => formatDate(row.original.created_at)
}, {
  accessorKey: 'event',
  header: 'Событие',
  cell: ({ row }) => h(UBadge, {
    color: getEventColor(row.original.event),
    variant: 'soft'
  }, () => getEventLabel(row.original.event))
}, {
  accessorKey: 'username',
  header: 'Пользователь',
  cell: ({ row }) => row.original.username || '—'
}, {
  accessorKey: 'user_role',
  header: 'Роль',
  cell: ({ row }) => row.original.user_role || '—'
}, {
  accessorKey: 'entity',
  header: 'Раздел',
  cell: ({ row }) => getEntityLabel(row.original.entity)
}, {
  accessorKey: 'entity_id',
  header: 'ID записи',
  cell: ({ row }) => row.original.entity_id || '—'
}, {
  accessorKey: 'method',
  header: 'Метод',
  cell: ({ row }) => h(UBadge, {
    color: 'neutral',
    variant: 'outline'
  }, () => row.original.method)
}, {
  accessorKey: 'status_code',
  header: 'Статус',
  cell: ({ row }) => h(UBadge, {
    color: getStatusColor(row.original.status_code),
    variant: 'soft'
  }, () => row.original.status_code ? String(row.original.status_code) : '—')
}, {
  accessorKey: 'ip_address',
  header: 'IP',
  cell: ({ row }) => row.original.ip_address || '—'
}, {
  accessorKey: 'details',
  header: 'Детали',
  cell: ({ row }) => h('span', {
    class: 'line-clamp-2 text-muted'
  }, getDetailsSummary(row.original.details))
}]
</script>

<template>
  <div class="space-y-6">
    <UPageCard
      title="Журнал безопасности"
      description="События входа, выхода, смены пароля и изменений данных в системе."
      variant="naked"
    />

    <UPageCard variant="subtle" :ui="{ container: 'gap-y-5' }">
      <div class="grid gap-3 lg:grid-cols-[1fr_220px_auto_auto]">
        <UInput
          v-model="search"
          icon="i-lucide-search"
          placeholder="Поиск по пользователю, разделу, IP или деталям"
          class="w-full"
          @keyup.enter="applySearch"
        />

        <USelect v-model="eventFilter" :items="eventItems" class="w-full" />

        <UButton
          label="Найти"
          icon="i-lucide-search"
          class="justify-center"
          @click="applySearch"
        />

        <UButton
          label="Сбросить"
          color="neutral"
          variant="outline"
          class="justify-center"
          @click="resetFilters"
        />
      </div>

      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-sm text-muted">
          Найдено событий: <span class="font-medium text-highlighted">{{ total }}</span>
        </p>

        <UButton
          label="Обновить"
          icon="i-lucide-refresh-cw"
          color="neutral"
          variant="ghost"
          :loading="status === 'pending'"
          @click="refreshEvents"
        />
      </div>

      <UAlert
        v-if="error"
        title="Не удалось загрузить журнал безопасности"
        description="Проверьте доступность backend и права администратора."
        color="error"
        variant="soft"
      />

      <UTable
        :data="events"
        :columns="columns"
        :loading="status === 'pending'"
        class="shrink-0"
        :ui="{
          base: 'table-fixed border-separate border-spacing-0',
          thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none',
          tbody: '[&>tr]:last:[&>td]:border-b-0',
          th: 'py-2 first:rounded-l-lg last:rounded-r-lg border-y border-default first:border-l last:border-r',
          td: 'border-b border-default align-top',
          separator: 'h-0'
        }"
      />

      <div class="flex flex-col gap-3 border-t border-default pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="text-sm text-muted">
          Страница {{ page }} из {{ totalPages }}
        </div>

        <UPagination
          v-model:page="page"
          :items-per-page="perPage"
          :total="total"
        />
      </div>
    </UPageCard>
  </div>
</template>
