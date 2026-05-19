<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { Podrs, Results } from '~/types'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  podr: Podrs | null
}>()

const results = ref<Results[]>([])
const resultsLoading = ref(false)
const toast = useToast()

const relatedResults = computed(() =>
  results.value.filter(result => result.podr_id === props.podr?.id)
)

const statusMetaMap = {
  1: { label: 'Соответствует', color: 'success' as const },
  2: { label: 'Не соответствует', color: 'error' as const },
  3: { label: 'В процессе', color: 'warning' as const }
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Да' : 'Нет'
  return String(value)
}

async function loadResults() {
  if (resultsLoading.value) return

  resultsLoading.value = true

  try {
    const api = useApiClient()
    const response = await api.results.getAll()
    results.value = response.data.filter((item: Results) => !item.deleted)
  } catch (error) {
    toast.add({
      title: 'Ошибка загрузки результатов',
      description: 'Не удалось получить связанные результаты подразделения.',
      color: 'error'
    })
  } finally {
    resultsLoading.value = false
  }
}

const columns: TableColumn<Results>[] = [
  {
    accessorKey: 'id',
    header: '№',
    cell: ({ row }) => row.original.id
  },
  {
    accessorKey: 'obr_name',
    header: 'Образец',
    cell: ({ row }) => row.original.obr_name || `#${row.original.obr_id}`
  },
  {
    accessorKey: 'status_id',
    header: 'Статус',
    cell: ({ row }) => {
      const status = statusMetaMap[(row.original.status_id ?? 0) as keyof typeof statusMetaMap]

      return h(
        resolveComponent('UBadge'),
        {
          color: status?.color ?? 'neutral',
          variant: 'soft'
        },
        () => row.original.status_name || status?.label || 'Неизвестно'
      )
    }
  },
  {
    accessorKey: 'simple_status',
    header: 'Завершено',
    cell: ({ row }) => row.original.simple_status ? 'Да' : 'Нет'
  },
  {
    accessorKey: 'time_in',
    header: 'Время поступления',
    cell: ({ row }) => row.original.time_in || '—'
  }
]

watch(
  () => open.value,
  async (value) => {
    if (value) {
      await loadResults()
    }
  }
)
</script>

<template>
  <UModal
    v-model:open="open"
    :title="podr ? podr.name : 'Детали подразделения'"
    :description="podr?.name_full || 'Подробная информация о подразделении'"
    :ui="{ content: 'sm:max-w-5xl overflow-hidden', header: 'border-b border-default', body: 'p-0', footer: 'border-t border-default' }"
  >
    <template #body>
      <div v-if="podr" class="relative overflow-hidden">
        <div class="absolute inset-x-0 top-0 h-32 bg-gradient-to-r from-primary-500/15 via-primary-400/10 to-transparent" />

        <div class="relative space-y-6 p-6">
          <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div class="flex items-start gap-4">
              <div class="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
                <UIcon name="i-lucide-building-2" class="size-7" />
              </div>
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-xl font-semibold text-highlighted">{{ podr.name }}</h3>
                  <UBadge color="primary" variant="soft" class="rounded-full">
                    Подразделение
                  </UBadge>
                </div>
                <p class="mt-1 text-sm text-muted">{{ podr.name_full || 'Полное название не указано' }}</p>
              </div>
            </div>

            <UBadge color="neutral" variant="soft">
              ID {{ podr.id }}
            </UBadge>
          </div>

          <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">ID</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ podr.id }}</p>
            </div>
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">Код</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ formatValue(podr.podr_cod) }}</p>
            </div>
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">Связанных результатов</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ relatedResults.length }}</p>
            </div>
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">Изменён</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ formatValue(podr.modified) }}</p>
            </div>
          </div>

          <div class="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-file-text" class="size-5 text-primary-500" />
                  Основные данные
                </h4>

                <div class="grid gap-4">
                  <div>
                    <p class="text-sm text-muted">Название</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(podr.name) }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-muted">Код подразделения</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(podr.podr_cod) }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-muted">Полное название</p>
                    <p class="mt-1 whitespace-pre-line font-medium text-highlighted">{{ formatValue(podr.name_full) }}</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <div class="mb-4 flex items-center justify-between gap-3">
                  <h4 class="flex items-center gap-2 font-semibold text-highlighted">
                    <UIcon name="i-lucide-activity" class="size-5 text-primary-500" />
                    Связанные результаты
                  </h4>

                  <UBadge color="neutral" variant="subtle">
                    {{ relatedResults.length }}
                  </UBadge>
                </div>

                <UTable
                  :data="relatedResults"
                  :columns="columns"
                  :loading="resultsLoading"
                  :ui="{
                    base: 'table-fixed border-separate border-spacing-0',
                    thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none',
                    tbody: '[&>tr]:last:[&>td]:border-b-0',
                    th: 'py-2 first:rounded-l-lg last:rounded-r-lg border-y border-default first:border-l last:border-r',
                    td: 'border-b border-default',
                    separator: 'h-0'
                  }"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div class="mb-4 flex size-16 items-center justify-center rounded-2xl bg-default text-muted ring-1 ring-default">
          <UIcon name="i-lucide-search-x" class="size-8" />
        </div>
        <h3 class="text-lg font-semibold text-highlighted">Подразделение не выбрано</h3>
        <p class="mt-1 max-w-sm text-sm text-muted">Выберите запись в таблице, чтобы открыть подробную карточку.</p>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full justify-end">
        <UButton label="Закрыть" color="neutral" variant="subtle" icon="i-lucide-x" @click="open = false" />
      </div>
    </template>
  </UModal>
</template>
