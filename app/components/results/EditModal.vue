<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { Obrs, Podrs, Results, Statuses } from '~/types'

const props = defineProps<{
  result: Results | null
}>()

const emit = defineEmits<{
  updated: []
}>()

const open = defineModel<boolean>('open', { default: false })

const api = useApiClient()
const toast = useToast()

const loading = ref(false)
const obrsLoading = ref(false)
const podrsLoading = ref(false)
const statusesLoading = ref(false)

const numberField = z.union([z.string(), z.number()])

const schema = z.object({
  obr_id: numberField.refine(value => Number(value) > 0, 'Выберите образец'),
  podr_id: numberField.refine(value => Number(value) > 0, 'Выберите подразделение'),
  status_id: numberField.refine(value => Number(value) > 0, 'Выберите статус'),
  comment: z.string().max(2000, 'Максимум 2000 символов').optional(),
  recommend: z.string().max(2000, 'Максимум 2000 символов').optional(),
  time_in: z.string().optional(),
  time_out: z.string().optional(),
  user_id: z.string().optional(),
  simple_status: z.boolean()
})

type Schema = z.output<typeof schema>
type SelectOption = { label: string; value: string }
type FormState = {
  obr_id: string
  podr_id: string
  status_id: string
  comment: string
  recommend: string
  time_in: string
  time_out: string
  user_id: string
  simple_status: boolean
}

const obrsOptions = ref<SelectOption[]>([])
const podrsOptions = ref<SelectOption[]>([])
const statusesOptions = ref<SelectOption[]>([])

const state = reactive<FormState>({
  obr_id: '',
  podr_id: '',
  status_id: '',
  comment: '',
  recommend: '',
  time_in: '',
  time_out: '',
  user_id: '',
  simple_status: false
})

function formatDateTimeForInput(value: string | null | undefined) {
  if (!value) return ''
  const isoCandidate = new Date(value)
  if (!Number.isNaN(isoCandidate.getTime()) && value.includes('-')) {
    const year = isoCandidate.getFullYear()
    const month = String(isoCandidate.getMonth() + 1).padStart(2, '0')
    const day = String(isoCandidate.getDate()).padStart(2, '0')
    const hours = String(isoCandidate.getHours()).padStart(2, '0')
    const minutes = String(isoCandidate.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day}T${hours}:${minutes}`
  }
  const [datePart, timePart] = value.split(' ')
  if (!datePart || !timePart) return ''
  const [day, month, year] = datePart.split('.')
  const [hours, minutes] = timePart.split(':')
  if (!day || !month || !year || !hours || !minutes) return ''
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`
}

function fillStateFromResult(result: Results) {
  state.obr_id = result.obr_id != null ? String(result.obr_id) : ''
  state.podr_id = result.podr_id != null ? String(result.podr_id) : ''
  state.status_id = result.status_id != null ? String(result.status_id) : ''
  state.comment = result.comment ?? ''
  state.recommend = result.recommend ?? ''
  state.time_in = formatDateTimeForInput(result.time_in)
  state.time_out = formatDateTimeForInput(result.time_out)
  state.user_id = result.user_id != null ? String(result.user_id) : ''
  state.simple_status = Boolean(result.simple_status)
}

function toOptionalString(value: string) {
  const normalizedValue = value.trim()
  return normalizedValue ? normalizedValue : undefined
}

function toOptionalNumber(value: string) {
  const normalizedValue = value.trim()
  return normalizedValue ? Number(normalizedValue) : undefined
}

function formatDateTimeForApi(value: string) {
  const normalizedValue = value.trim()
  if (!normalizedValue) return undefined
  return normalizedValue.replace('T', ' ') + ':00'
}

function extractErrorMessages(value: unknown): string[] {
  if (typeof value === 'string') return value.trim() ? [value] : []
  if (typeof value === 'number' || typeof value === 'boolean') return [String(value)]
  if (Array.isArray(value)) return value.flatMap(item => extractErrorMessages(item))
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (typeof record.message === 'string' && record.message.trim()) return [record.message]
    if (typeof record.error === 'string' && record.error.trim()) return [record.error]
    return Object.values(record).flatMap(item => extractErrorMessages(item))
  }
  return []
}

function getErrorDescription(error: unknown) {
  const apiError = error as { data?: unknown; message?: string; statusMessage?: string }
  const messages = extractErrorMessages(apiError?.data)
  if (messages.length) return [...new Set(messages)].join(' ')
  return apiError?.message || apiError?.statusMessage || 'Не удалось обновить результат.'
}

async function loadObrsOptions() {
  if (obrsLoading.value) return
  obrsLoading.value = true
  try {
    const response = await api.obrs.getAll()
    obrsOptions.value = response.data
      .filter((item: Obrs) => !item.deleted)
      .map((item: Obrs) => ({ label: `#${item.id} ${item.name}`, value: String(item.id) }))
  } catch (error) {
    toast.add({ title: 'Ошибка загрузки образцов', description: getErrorDescription(error), color: 'error' })
  } finally {
    obrsLoading.value = false
  }
}

async function loadPodrsOptions() {
  if (podrsLoading.value) return
  podrsLoading.value = true
  try {
    const response = await api.podrs.getAll()
    podrsOptions.value = response.data
      .filter((item: Podrs) => !item.deleted)
      .map((item: Podrs) => ({ label: item.name, value: String(item.id) }))
  } catch (error) {
    toast.add({ title: 'Ошибка загрузки подразделений', description: getErrorDescription(error), color: 'error' })
  } finally {
    podrsLoading.value = false
  }
}

async function loadStatusesOptions() {
  if (statusesLoading.value) return
  statusesLoading.value = true
  try {
    const response = await api.statuses.getAll()
    statusesOptions.value = response.data.map((item: Statuses) => ({ label: item.name, value: String(item.id) }))
  } catch (error) {
    toast.add({ title: 'Ошибка загрузки статусов', description: getErrorDescription(error), color: 'error' })
  } finally {
    statusesLoading.value = false
  }
}

async function onSubmit(event: FormSubmitEvent<Schema>) {
  if (!props.result) return
  loading.value = true
  try {
    const payload: Partial<Results> = {
      obr_id: Number(event.data.obr_id),
      podr_id: Number(event.data.podr_id),
      status_id: Number(event.data.status_id),
      comment: toOptionalString(event.data.comment || '') ?? null,
      recommend: toOptionalString(event.data.recommend || '') ?? null,
      time_in: formatDateTimeForApi(event.data.time_in || '') ?? null,
      time_out: formatDateTimeForApi(event.data.time_out || '') ?? null,
      user_id: toOptionalNumber(event.data.user_id || '') ?? null,
      simple_status: event.data.simple_status
    }

    await api.results.update(props.result.id, payload)
    await refreshNuxtData('results')

    toast.add({
      title: 'Результат обновлён',
      description: `Изменения для результата #${props.result.id} сохранены.`,
      color: 'success'
    })

    emit('updated')
    open.value = false
  } catch (error) {
    toast.add({
      title: 'Ошибка обновления',
      description: getErrorDescription(error),
      color: 'error'
    })
  } finally {
    loading.value = false
  }
}

watch(
  () => open.value,
  async (value) => {
    if (!value || !props.result) return
    await Promise.all([loadObrsOptions(), loadPodrsOptions(), loadStatusesOptions()])
    fillStateFromResult(props.result)
  }
)

watch(
  () => props.result,
  (value) => {
    if (value && open.value) {
      fillStateFromResult(value)
    }
  }
)
</script>

<template>
  <UModal
    v-model:open="open"
    :title="result ? `Редактирование результата #${result.id}` : 'Редактирование результата'"
    description="Обновите параметры результата и сохраните изменения."
    :ui="{ content: 'sm:max-w-4xl', body: 'p-0' }"
  >
    <template #body>
      <div v-if="result" class="space-y-6 p-6">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div class="flex items-start gap-4">
            <div class="flex size-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
              <UIcon name="i-lucide-pencil-line" class="size-7" />
            </div>
            <div>
              <h3 class="text-xl font-semibold text-highlighted">Результат #{{ result.id }}</h3>
              <p class="mt-1 text-sm text-muted">{{ result.obr_name ?? `Образец #${result.obr_id}` }} · {{ result.podr_name ?? `Подразделение #${result.podr_id}` }}</p>
            </div>
          </div>
          <UBadge :color="state.simple_status ? 'success' : 'warning'" variant="soft">
            {{ state.simple_status ? 'Завершён' : 'В работе' }}
          </UBadge>
        </div>

        <UForm :schema="schema" :state="state" class="space-y-6" @submit="onSubmit">
          <div class="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-file-text" class="size-5 text-primary-500" />
                  Основные параметры
                </h4>
                <div class="grid gap-4">
                  <UFormField label="Образец" name="obr_id" required>
                    <USelect v-model="state.obr_id" :items="obrsOptions" :loading="obrsLoading" class="w-full" />
                  </UFormField>
                  <UFormField label="Подразделение" name="podr_id" required>
                    <USelect v-model="state.podr_id" :items="podrsOptions" :loading="podrsLoading" class="w-full" />
                  </UFormField>
                  <UFormField label="Статус" name="status_id" required>
                    <USelect v-model="state.status_id" :items="statusesOptions" :loading="statusesLoading" class="w-full" />
                  </UFormField>
                </div>
              </div>

              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-message-square-text" class="size-5 text-primary-500" />
                  Комментарии
                </h4>
                <div class="grid gap-4">
                  <UFormField label="Примечание" name="comment">
                    <UTextarea v-model="state.comment" :rows="4" autoresize class="w-full" />
                  </UFormField>
                  <UFormField label="Рекомендации" name="recommend">
                    <UTextarea v-model="state.recommend" :rows="4" autoresize class="w-full" />
                  </UFormField>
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
                  <UFormField label="Время поступления" name="time_in">
                    <UInput v-model="state.time_in" type="datetime-local" class="w-full" />
                  </UFormField>
                  <UFormField label="Время выпуска" name="time_out">
                    <UInput v-model="state.time_out" type="datetime-local" class="w-full" />
                  </UFormField>
                  <UFormField label="ID пользователя" name="user_id">
                    <UInput v-model="state.user_id" type="number" class="w-full" />
                  </UFormField>
                </div>
              </div>

              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <label class="flex items-center justify-between gap-3 rounded-2xl border border-default bg-default p-4">
                  <div>
                    <p class="font-medium text-highlighted">Завершено</p>
                    <p class="text-sm text-muted">Отметьте, если результат уже оформлен окончательно</p>
                  </div>
                  <UCheckbox v-model="state.simple_status" />
                </label>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-3 border-t border-default pt-4">
            <UButton label="Отмена" color="neutral" variant="subtle" :disabled="loading" @click="open = false" />
            <UButton label="Сохранить изменения" color="primary" variant="solid" type="submit" :loading="loading" icon="i-lucide-save" />
          </div>
        </UForm>
      </div>

      <div v-else class="p-6 text-sm text-muted">Для редактирования выберите результат в таблице.</div>
    </template>
  </UModal>
</template>
