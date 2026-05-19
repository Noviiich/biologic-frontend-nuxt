<script setup lang="ts">
import type { Zakls } from '~/types'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  zakl: Zakls | null
}>()

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  return String(value)
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="zakl?.name || 'Детали заключения'"
    :description="zakl?.text || 'Подробная информация по выбранному заключению.'"
    :ui="{ content: 'sm:max-w-4xl overflow-hidden', body: 'p-0' }"
  >
    <template #body>
      <div v-if="zakl" class="space-y-6 p-6">
        <div class="flex items-start gap-4">
          <div class="flex size-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
            <UIcon name="i-lucide-scroll-text" class="size-7" />
          </div>
          <div>
            <h3 class="text-xl font-semibold text-highlighted">{{ zakl.name }}</h3>
            <p class="mt-1 text-sm text-muted">Справочник заключений</p>
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-3">
          <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
            <p class="text-xs font-medium uppercase tracking-wide text-muted">ID</p>
            <p class="mt-2 text-base font-semibold text-highlighted">{{ zakl.id }}</p>
          </div>
          <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
            <p class="text-xs font-medium uppercase tracking-wide text-muted">Пользователь</p>
            <p class="mt-2 text-base font-semibold text-highlighted">{{ formatValue(zakl.user_id) }}</p>
          </div>
          <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
            <p class="text-xs font-medium uppercase tracking-wide text-muted">Изменён</p>
            <p class="mt-2 text-base font-semibold text-highlighted">{{ formatValue(zakl.modified) }}</p>
          </div>
        </div>

        <div class="rounded-3xl border border-default bg-default/40 p-5">
          <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
            <UIcon name="i-lucide-file-text" class="size-5 text-primary-500" />
            Текст заключения
          </h4>

          <div class="rounded-2xl bg-default px-4 py-3 ring-1 ring-default">
            <p class="whitespace-pre-line text-sm text-toned">{{ formatValue(zakl.text) }}</p>
          </div>
        </div>
      </div>
    </template>
  </UModal>
</template>
