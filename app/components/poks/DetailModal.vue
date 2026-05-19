<script setup lang="ts">
import type { ObrTypes, Podrs, Poks } from '~/types'
import type { ApiListResponse } from '~/types/api'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  pok: Poks | null
}>()

const api = useApiClient()

const { data: podrsData } = await useAsyncData<ApiListResponse<Podrs>>('podrs-poks-detail', async () => api.podrs.getAll())
const { data: obrTypesData } = await useAsyncData<ApiListResponse<ObrTypes>>('obr-types-poks-detail', async () => api.obrTypes.getAll())

const podrsMap = computed(() => Object.fromEntries((podrsData.value?.data ?? []).map(item => [item.id, item.name])))
const obrTypesMap = computed(() => Object.fromEntries((obrTypesData.value?.data ?? []).map(item => [item.id, item.name])))

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  return String(value)
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="pok?.name || 'Детали показателя'"
    description="Подробная информация по выбранному показателю."
    :ui="{ content: 'sm:max-w-4xl overflow-hidden', body: 'p-0' }"
  >
    <template #body>
      <div v-if="pok" class="space-y-6 p-6">
        <div class="flex items-start gap-4">
          <div class="flex size-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
            <UIcon name="i-lucide-test-tube-diagonal" class="size-7" />
          </div>
          <div>
            <h3 class="text-xl font-semibold text-highlighted">{{ pok.name }}</h3>
            <p class="mt-1 text-sm text-muted">Справочник показателей</p>
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-3">
          <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
            <p class="text-xs font-medium uppercase tracking-wide text-muted">ID</p>
            <p class="mt-2 text-base font-semibold text-highlighted">{{ pok.id }}</p>
          </div>
          <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
            <p class="text-xs font-medium uppercase tracking-wide text-muted">Подразделение</p>
            <p class="mt-2 text-base font-semibold text-highlighted">{{ podrsMap[pok.podr_id] || formatValue(pok.podr_id) }}</p>
          </div>
          <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
            <p class="text-xs font-medium uppercase tracking-wide text-muted">Тип образца</p>
            <p class="mt-2 text-base font-semibold text-highlighted">{{ pok.obr_type_id ? (obrTypesMap[pok.obr_type_id] || formatValue(pok.obr_type_id)) : '—' }}</p>
          </div>
        </div>

        <div class="rounded-3xl border border-default bg-default/40 p-5">
          <dl class="divide-y divide-default">
            <div class="grid gap-1 py-4 sm:grid-cols-[220px_1fr] sm:gap-6">
              <dt class="text-sm font-medium text-muted">Единицы измерения</dt>
              <dd class="text-sm font-medium text-highlighted">{{ formatValue(pok.edizm) }}</dd>
            </div>
            <div class="grid gap-1 py-4 sm:grid-cols-[220px_1fr] sm:gap-6">
              <dt class="text-sm font-medium text-muted">Норма</dt>
              <dd class="text-sm font-medium text-highlighted">{{ formatValue(pok.norm) }}</dd>
            </div>
            <div class="grid gap-1 py-4 sm:grid-cols-[220px_1fr] sm:gap-6">
              <dt class="text-sm font-medium text-muted">Значение нормы</dt>
              <dd class="text-sm font-medium text-highlighted">{{ formatValue(pok.norm_value) }}</dd>
            </div>
            <div class="grid gap-1 py-4 sm:grid-cols-[220px_1fr] sm:gap-6">
              <dt class="text-sm font-medium text-muted">Текст по умолчанию</dt>
              <dd class="whitespace-pre-line text-sm font-medium text-highlighted">{{ formatValue(pok.default_text) }}</dd>
            </div>
            <div class="grid gap-1 py-4 sm:grid-cols-[220px_1fr] sm:gap-6">
              <dt class="text-sm font-medium text-muted">Комментарий</dt>
              <dd class="whitespace-pre-line text-sm font-medium text-highlighted">{{ formatValue(pok.comment) }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </template>
  </UModal>
</template>
