<script setup lang="ts">
import type { Results } from '~/types'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  result: Results | null
}>()

const statusMetaMap = {
  1: { label: 'Соответствует', color: 'success' as const, icon: 'i-lucide-badge-check' },
  2: { label: 'Не соответствует', color: 'error' as const, icon: 'i-lucide-badge-alert' },
  3: { label: 'В процессе', color: 'warning' as const, icon: 'i-lucide-loader-circle' }
}

const statusMeta = computed(() => {
  if (!props.result) {
    return { label: 'Нет данных', color: 'neutral' as const, icon: 'i-lucide-circle-help' }
  }

  return statusMetaMap[(props.result.status_id ?? 0) as keyof typeof statusMetaMap] ?? {
    label: props.result.status_name ?? `Статус #${props.result.status_id}`,
    color: 'neutral' as const,
    icon: 'i-lucide-info'
  }
})

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Да' : 'Нет'
  return String(value)
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="result ? `Результат #${result.id}` : 'Детали результата'"
    :description="result?.obr_name || 'Подробная информация по результату исследования'"
    :ui="{ content: 'sm:max-w-4xl overflow-hidden', header: 'border-b border-default', body: 'p-0', footer: 'border-t border-default' }"
  >
    <template #body>
      <div v-if="result" class="relative overflow-hidden">
        <div class="absolute inset-x-0 top-0 h-32 bg-gradient-to-r from-primary-500/15 via-primary-400/10 to-transparent" />
        <div class="relative space-y-6 p-6">
          <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div class="flex items-start gap-4">
              <div class="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
                <UIcon name="i-lucide-clipboard-list" class="size-7" />
              </div>
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-xl font-semibold text-highlighted">{{ result.obr_name ?? `Образец #${result.obr_id}` }}</h3>
                  <UBadge :label="statusMeta.label" :color="statusMeta.color" :icon="statusMeta.icon" variant="soft" class="rounded-full" />
                </div>
                <p class="mt-1 text-sm text-muted">{{ result.podr_name ?? `Подразделение #${result.podr_id}` }}</p>
              </div>
            </div>
            <UBadge :color="result.simple_status ? 'success' : 'warning'" variant="soft">
              {{ result.simple_status ? 'Завершён' : 'В работе' }}
            </UBadge>
          </div>

          <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">ID</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ result.id }}</p>
            </div>
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">Статус</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ formatValue(result.status_name ?? result.status_id) }}</p>
            </div>
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">Образец ID</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ formatValue(result.obr_id) }}</p>
            </div>
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">Подразделение ID</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ formatValue(result.podr_id) }}</p>
            </div>
          </div>

          <div class="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-message-square-text" class="size-5 text-primary-500" />
                  Примечание
                </h4>
                <div class="rounded-2xl bg-default px-4 py-3 ring-1 ring-default">
                  <p class="whitespace-pre-line text-sm text-toned">{{ formatValue(result.comment) }}</p>
                </div>
              </div>

              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-list-checks" class="size-5 text-primary-500" />
                  Рекомендации
                </h4>
                <div class="rounded-2xl bg-default px-4 py-3 ring-1 ring-default">
                  <p class="whitespace-pre-line text-sm text-toned">{{ formatValue(result.recommend) }}</p>
                </div>
              </div>
            </div>

            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-clock-3" class="size-5 text-primary-500" />
                  Временные данные
                </h4>
                <div class="grid gap-4">
                  <div>
                    <p class="text-sm text-muted">Время поступления</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(result.time_in) }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-muted">Время выпуска</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(result.time_out) }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-muted">ID пользователя</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(result.user_id) }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div class="mb-4 flex size-16 items-center justify-center rounded-2xl bg-default text-muted ring-1 ring-default">
          <UIcon name="i-lucide-search-x" class="size-8" />
        </div>
        <h3 class="text-lg font-semibold text-highlighted">Результат не выбран</h3>
        <p class="mt-1 max-w-sm text-sm text-muted">Выберите результат в таблице, чтобы открыть его подробную карточку.</p>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full justify-end">
        <UButton label="Закрыть" color="neutral" variant="subtle" icon="i-lucide-x" @click="open = false" />
      </div>
    </template>
  </UModal>
</template>
