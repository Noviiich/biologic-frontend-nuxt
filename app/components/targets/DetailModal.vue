<script setup lang="ts">
import type { Targets } from '~/types'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  target: Targets | null
}>()

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Да' : 'Нет'

  return String(value)
}

const stats = computed(() => {
  if (!props.target) return []

  return [
    {
      label: 'ID',
      value: props.target.id,
      icon: 'i-lucide-hash'
    },
    {
      label: 'Создана',
      value: props.target.created,
      icon: 'i-lucide-calendar-plus'
    },
    {
      label: 'Изменена',
      value: props.target.modified,
      icon: 'i-lucide-calendar-clock'
    }
  ]
})

const details = computed(() => {
  if (!props.target) return []

  return [
    {
      label: 'Название цели',
      value: props.target.name
    },
    {
      label: 'Комментарий',
      value: props.target.comment,
      multiline: true
    },
    {
      label: 'ID пользователя',
      value: props.target.user_id
    }
  ]
})
</script>

<template>
  <UModal
    v-model:open="open"
    :title="target?.name || 'Детали цели'"
    :description="target?.comment || 'Подробная информация о цели исследования'"
    :ui="{
      content: 'sm:max-w-5xl overflow-hidden',
      header: 'border-b border-default',
      body: 'p-0',
      footer: 'border-t border-default'
    }"
  >
    <template #body>
      <div v-if="target" class="relative overflow-hidden">
        <div
          class="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-br from-primary-500/15 via-primary-400/5 to-transparent"
        />

        <div class="relative space-y-6 p-6">
          <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div class="flex items-start gap-4">
              <div
                class="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20"
              >
                <UIcon name="i-lucide-target" class="size-7" />
              </div>

              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="truncate text-xl font-semibold text-highlighted">
                    {{ target.name }}
                  </h3>

                  <UBadge color="primary" variant="soft" class="rounded-full">
                    Цель исследования
                  </UBadge>
                </div>

                <p class="mt-1 max-w-2xl text-sm text-muted">
                  {{ target.comment || 'Комментарий не указан' }}
                </p>
              </div>
            </div>

            <UBadge
              color="neutral"
              variant="subtle"
              icon="i-lucide-fingerprint"
              class="shrink-0"
            >
              ID {{ target.id }}
            </UBadge>
          </div>

          <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <UCard
              v-for="item in stats"
              :key="item.label"
              :ui="{
                root: 'bg-default/60 ring-1 ring-default',
                body: 'p-4'
              }"
            >
              <div class="flex items-center gap-3">
                <div
                  class="flex size-10 items-center justify-center rounded-xl bg-muted text-muted"
                >
                  <UIcon :name="item.icon" class="size-5" />
                </div>

                <div class="min-w-0">
                  <p class="text-xs font-medium uppercase tracking-wide text-muted">
                    {{ item.label }}
                  </p>
                  <p class="mt-1 truncate text-base font-semibold text-highlighted">
                    {{ formatValue(item.value) }}
                  </p>
                </div>
              </div>
            </UCard>
          </div>

          <UCard
            :ui="{
              root: 'bg-default/40 ring-1 ring-default',
              header: 'border-b border-default',
              body: 'p-0'
            }"
          >
            <template #header>
              <div class="flex items-center gap-2">
                <UIcon name="i-lucide-file-text" class="size-5 text-primary-500" />
                <h4 class="font-semibold text-highlighted">
                  Основные данные
                </h4>
              </div>
            </template>

            <dl class="divide-y divide-default">
              <div
                v-for="item in details"
                :key="item.label"
                class="grid gap-1 px-5 py-4 sm:grid-cols-[220px_1fr] sm:gap-6"
              >
                <dt class="text-sm font-medium text-muted">
                  {{ item.label }}
                </dt>

                <dd
                  class="text-sm font-medium text-highlighted"
                  :class="{ 'whitespace-pre-line': item.multiline }"
                >
                  {{ formatValue(item.value) }}
                </dd>
              </div>
            </dl>
          </UCard>
        </div>
      </div>

      <div
        v-else
        class="flex flex-col items-center justify-center px-6 py-16 text-center"
      >
        <div
          class="mb-4 flex size-16 items-center justify-center rounded-2xl bg-muted text-muted ring-1 ring-default"
        >
          <UIcon name="i-lucide-search-x" class="size-8" />
        </div>

        <h3 class="text-lg font-semibold text-highlighted">
          Цель не выбрана
        </h3>

        <p class="mt-1 max-w-sm text-sm text-muted">
          Выберите запись в таблице, чтобы открыть подробную карточку.
        </p>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          label="Закрыть"
          color="neutral"
          variant="subtle"
          icon="i-lucide-x"
          @click="open = false"
        />
      </div>
    </template>
  </UModal>
</template>