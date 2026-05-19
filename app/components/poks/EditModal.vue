<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { ObrTypes, Podrs, Poks } from '~/types'

type SelectOption = {
  label: string
  value: string
}

const props = defineProps<{
  pok: Poks | null
}>()

const emit = defineEmits<{
  updated: []
}>()

const open = defineModel<boolean>('open', { default: false })
const loading = ref(false)
const podrsLoading = ref(false)
const obrTypesLoading = ref(false)
const podrOptions = ref<SelectOption[]>([])
const obrTypeOptions = ref<SelectOption[]>([])

const api = useApiClient()
const toast = useToast()

const selectNumberField = z.union([z.string(), z.number()])

const schema = z.object({
  name: z.string().trim().min(1, 'Укажите название показателя').max(255, 'Максимум 255 символов'),
  podr_id: selectNumberField.refine(value => Number(value) > 0, 'Выберите подразделение'),
  obr_type_id: z.string().optional(),
  edizm: z.string().trim().min(1, 'Укажите единицу измерения').max(50, 'Максимум 50 символов'),
  norm: z.string().trim().optional(),
  norm_value: z.string().trim().min(1, 'Укажите значение нормы').max(255, 'Максимум 255 символов'),
  default_text: z.string().trim().optional(),
  comment: z.string().trim().optional(),
  user_id: z.string().optional()
})

type Schema = z.output<typeof schema>

const state = reactive({
  name: '',
  podr_id: '',
  obr_type_id: '',
  edizm: '',
  norm: '',
  norm_value: 'norma',
  default_text: '',
  comment: '',
  user_id: ''
})

function fillStateFromPok(pok: Poks) {
  state.name = pok.name ?? ''
  state.podr_id = String(pok.podr_id ?? '')
  state.obr_type_id = pok.obr_type_id ? String(pok.obr_type_id) : ''
  state.edizm = pok.edizm ?? ''
  state.norm = pok.norm ?? ''
  state.norm_value = pok.norm_value ?? 'norma'
  state.default_text = pok.default_text ?? ''
  state.comment = pok.comment ?? ''
  state.user_id = pok.user_id ? String(pok.user_id) : ''
}

function toOptionalString(value: string) {
  const normalizedValue = value.trim()
  return normalizedValue ? normalizedValue : null
}

function toOptionalNumber(value: string) {
  const normalizedValue = value.trim()
  return normalizedValue ? Number(normalizedValue) : null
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
  const apiError = error as { data?: unknown, message?: string, statusMessage?: string }
  const messages = extractErrorMessages(apiError?.data)
  if (messages.length) return [...new Set(messages)].join(' ')
  return apiError?.message || apiError?.statusMessage || 'Не удалось обновить показатель.'
}

async function loadPodrsOptions() {
  if (podrsLoading.value) return
  podrsLoading.value = true

  try {
    const response = await api.podrs.getAll()
    podrOptions.value = response.data
      .filter((item: Podrs) => !item.deleted)
      .map((item: Podrs) => ({
        label: item.name,
        value: String(item.id)
      }))
  } catch (error) {
    toast.add({
      title: 'Ошибка загрузки подразделений',
      description: getErrorDescription(error),
      color: 'error'
    })
  } finally {
    podrsLoading.value = false
  }
}

async function loadObrTypesOptions() {
  if (obrTypesLoading.value) return
  obrTypesLoading.value = true

  try {
    const response = await api.obrTypes.getAll()
    obrTypeOptions.value = response.data
      .filter((item: ObrTypes) => !item.deleted)
      .map((item: ObrTypes) => ({
        label: item.name,
        value: String(item.id)
      }))
  } catch (error) {
    toast.add({
      title: 'Ошибка загрузки типов образцов',
      description: getErrorDescription(error),
      color: 'error'
    })
  } finally {
    obrTypesLoading.value = false
  }
}

async function onSubmit(event: FormSubmitEvent<Schema>) {
  if (!props.pok) return

  loading.value = true

  try {
    const payload: Partial<Poks> = {
      name: event.data.name.trim(),
      podr_id: Number(event.data.podr_id),
      obr_type_id: toOptionalNumber(event.data.obr_type_id || ''),
      edizm: event.data.edizm.trim(),
      norm: toOptionalString(event.data.norm || ''),
      norm_value: event.data.norm_value.trim(),
      default_text: toOptionalString(event.data.default_text || ''),
      comment: toOptionalString(event.data.comment || ''),
      user_id: toOptionalNumber(event.data.user_id || '')
    }

    await api.poks.update(props.pok.id, payload)
    await refreshNuxtData('poks')

    toast.add({
      title: 'Показатель обновлён',
      description: `Изменения для записи #${props.pok.id} сохранены.`,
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

watch(() => open.value, async (value) => {
  if (!value || !props.pok) return

  await Promise.all([
    loadPodrsOptions(),
    loadObrTypesOptions()
  ])

  fillStateFromPok(props.pok)
})

watch(() => props.pok, (value) => {
  if (value && open.value) {
    fillStateFromPok(value)
  }
})
</script>

<template>
  <UModal
    v-model:open="open"
    :title="pok ? `Редактирование показателя #${pok.id}` : 'Редактирование показателя'"
    description="Обновите данные показателя и сохраните изменения."
    :ui="{ content: 'sm:max-w-4xl', body: 'p-0' }"
  >
    <template #body>
      <div v-if="pok" class="space-y-6 p-6">
        <div class="flex items-start justify-between gap-4">
          <div class="flex items-start gap-4">
            <div class="flex size-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
              <UIcon name="i-lucide-pencil-line" class="size-7" />
            </div>
            <div>
              <h3 class="text-xl font-semibold text-highlighted">{{ pok.name }}</h3>
              <p class="mt-1 text-sm text-muted">Карточка показателя #{{ pok.id }}</p>
            </div>
          </div>

          <UBadge color="neutral" variant="soft">ID {{ pok.id }}</UBadge>
        </div>

        <UForm :schema="schema" :state="state" class="space-y-6" @submit="onSubmit">
          <div class="grid gap-6 xl:grid-cols-2">
            <div class="rounded-3xl border border-default bg-default/40 p-5">
              <div class="grid gap-4">
                <UFormField label="Название" name="name" required>
                  <UInput v-model="state.name" class="w-full" />
                </UFormField>

                <UFormField label="Подразделение" name="podr_id" required>
                  <USelect v-model="state.podr_id" :items="podrOptions" :loading="podrsLoading" class="w-full" />
                </UFormField>

                <UFormField label="Тип образца" name="obr_type_id">
                  <USelect v-model="state.obr_type_id" :items="obrTypeOptions" :loading="obrTypesLoading" class="w-full" />
                </UFormField>

                <UFormField label="Единицы измерения" name="edizm" required>
                  <UInput v-model="state.edizm" class="w-full" />
                </UFormField>
              </div>
            </div>

            <div class="rounded-3xl border border-default bg-default/40 p-5">
              <div class="grid gap-4">
                <UFormField label="Норма" name="norm">
                  <UInput v-model="state.norm" class="w-full" />
                </UFormField>

                <UFormField label="Значение нормы" name="norm_value" required>
                  <UInput v-model="state.norm_value" class="w-full" />
                </UFormField>

                <UFormField label="Текст по умолчанию" name="default_text">
                  <UTextarea v-model="state.default_text" :rows="4" autoresize class="w-full" />
                </UFormField>

                <UFormField label="Комментарий" name="comment">
                  <UTextarea v-model="state.comment" :rows="4" autoresize class="w-full" />
                </UFormField>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-3 border-t border-default pt-4">
            <UButton label="Отмена" color="neutral" variant="subtle" @click="open = false" />
            <UButton type="submit" label="Сохранить" icon="i-lucide-save" :loading="loading" />
          </div>
        </UForm>
      </div>
    </template>
  </UModal>
</template>
