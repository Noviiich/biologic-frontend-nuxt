<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { Naprs, Resobjects } from '~/types'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  resobject: Resobjects | null
}>()

const naprs = ref<Naprs[]>([])
const naprsLoading = ref(false)
const toast = useToast()

const relatedNaprs = computed(() =>
  naprs.value.filter(napr => napr.resobject_id === props.resobject?.id)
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

async function loadNaprs() {
  if (naprsLoading.value) return

  naprsLoading.value = true

  try {
    const api = useApiClient()
    const response = await api.naprs.getAll()
    naprs.value = response.data.filter((item: Naprs) => !item.deleted)
  } catch (error) {
    toast.add({
      title: 'Ошибка загрузки направлений',
      description: 'Не удалось получить связанные направления для объекта.',
      color: 'error'
    })
  } finally {
    naprsLoading.value = false
  }
}

const columns: TableColumn<Naprs>[] = [
  {
    accessorKey: 'id',
    header: '№',
    cell: ({ row }) => row.original.id
  },
  {
    accessorKey: 'year',
    header: 'Год',
    cell: ({ row }) => row.original.year
  },
  {
    accessorKey: 'sandoctor_name',
    header: 'Санитарный врач',
    cell: ({ row }) => row.original.sandoctor_name || `#${row.original.sandoctor_id}`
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
    accessorKey: 'time_otbor',
    header: 'Время отбора',
    cell: ({ row }) => row.original.time_otbor || '—'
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
      await loadNaprs()
    }
  }
)
</script>

<template>
  <UModal
    v-model:open="open"
    :title="resobject ? resobject.name : 'Детали объекта'"
    :description="resobject?.name_full || 'Подробная информация по объекту исследования'"
    :ui="{ content: 'sm:max-w-5xl overflow-hidden', header: 'border-b border-default', body: 'p-0', footer: 'border-t border-default' }"
  >
    <template #body>
      <div v-if="resobject" class="relative overflow-hidden">
        <div class="absolute inset-x-0 top-0 h-32 bg-gradient-to-r from-primary-500/15 via-primary-400/10 to-transparent" />

        <div class="relative space-y-6 p-6">
          <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div class="flex items-start gap-4">
              <div class="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
                <UIcon name="i-lucide-building" class="size-7" />
              </div>
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-xl font-semibold text-highlighted">{{ resobject.name }}</h3>
                  <UBadge color="primary" variant="soft" class="rounded-full">
                    Объект
                  </UBadge>
                </div>
                <p class="mt-1 text-sm text-muted">{{ resobject.name_full || 'Полное название не указано' }}</p>
              </div>
            </div>

            <UBadge color="neutral" variant="soft">
              ID {{ resobject.id }}
            </UBadge>
          </div>

          <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">ID</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ resobject.id }}</p>
            </div>
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">Связанных направлений</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ relatedNaprs.length }}</p>
            </div>
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">Создан</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ formatValue(resobject.created) }}</p>
            </div>
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">Изменён</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ formatValue(resobject.modified) }}</p>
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
                    <p class="text-sm text-muted">Краткое название</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(resobject.name) }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-muted">Полное название</p>
                    <p class="mt-1 whitespace-pre-line font-medium text-highlighted">{{ formatValue(resobject.name_full) }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-muted">Адрес</p>
                    <p class="mt-1 whitespace-pre-line font-medium text-highlighted">{{ formatValue(resobject.adress) }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-muted">ID пользователя</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(resobject.user_id) }}</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <div class="mb-4 flex items-center justify-between gap-3">
                  <h4 class="flex items-center gap-2 font-semibold text-highlighted">
                    <UIcon name="i-lucide-compass" class="size-5 text-primary-500" />
                    Связанные направления
                  </h4>

                  <UBadge color="neutral" variant="subtle">
                    {{ relatedNaprs.length }}
                  </UBadge>
                </div>

                <UTable
                  :data="relatedNaprs"
                  :columns="columns"
                  :loading="naprsLoading"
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
        <h3 class="text-lg font-semibold text-highlighted">Объект не выбран</h3>
        <p class="mt-1 max-w-sm text-sm text-muted">Выберите объект в таблице, чтобы открыть его подробную карточку.</p>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full justify-end">
        <UButton label="Закрыть" color="neutral" variant="subtle" icon="i-lucide-x" @click="open = false" />
      </div>
    </template>
  </UModal>
</template>
