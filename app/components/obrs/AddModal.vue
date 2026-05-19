<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { Naprs, Obrs, ObrTypes } from '~/types'

const now = new Date()

const monthOptions = [
  { label: 'Январь', value: '1' },
  { label: 'Февраль', value: '2' },
  { label: 'Март', value: '3' },
  { label: 'Апрель', value: '4' },
  { label: 'Май', value: '5' },
  { label: 'Июнь', value: '6' },
  { label: 'Июль', value: '7' },
  { label: 'Август', value: '8' },
  { label: 'Сентябрь', value: '9' },
  { label: 'Октябрь', value: '10' },
  { label: 'Ноябрь', value: '11' },
  { label: 'Декабрь', value: '12' }
]

const statusOptions = [
  { label: 'Соответствует', value: '1' },
  { label: 'Не соответствует', value: '2' },
  { label: 'В процессе', value: '3' }
]

const numberLikeField = z.union([z.string(), z.number()])

const schema = z.object({
  month: numberLikeField.refine(value => {
    const month = Number(value)
    return month >= 1 && month <= 12
  }, 'Месяц должен быть от 1 до 12'),
  year: numberLikeField.refine(value => {
    const year = Number(value)
    return Number.isInteger(year) && year >= 2000 && year <= 2100
  }, 'Некорректный год'),
  napr_id: numberLikeField.refine(value => Number(value) > 0, 'ID направления должен быть больше 0'),
  obr_type_id: numberLikeField.refine(value => Number(value) > 0, 'ID типа образца должен быть больше 0'),
  name: z.string().trim().min(1, 'Укажите наименование').max(2000, 'Максимум 2000 символов'),
  alt_name: z.string().trim().min(1, 'Укажите альтернативное имя').max(400, 'Максимум 400 символов'),
  mass: z.string().max(200, 'Максимум 200 символов').optional(),
  target: z.string().max(400, 'Максимум 400 символов').optional(),
  comment: z.string().max(2000, 'Максимум 2000 символов').optional(),
  section: z.string().max(400, 'Максимум 400 символов').optional(),
  postavka: z.string().max(400, 'Максимум 400 символов').optional(),
  nomencl_cod: z.string().max(16, 'Максимум 16 символов').optional(),
  part_cod: z.string().max(16, 'Максимум 16 символов').optional(),
  postavshik: z.string().max(400, 'Максимум 400 символов').optional(),
  urgent: z.boolean(),
  time_in: z.string().optional(),
  time_out: z.string().optional(),
  status_id: numberLikeField.refine(value => Number(value) > 0, 'Некорректный статус'),
  simple_status: z.boolean(),
  protocol_id: z.union([z.string(), z.number()]).optional(),
  user_id: z.union([z.string(), z.number()]).optional()
})

type Schema = z.output<typeof schema>

type SelectOption = {
  label: string
  value: string
}

type FormState = {
  month: string
  id_month: string
  year: string
  napr_id: string
  obr_type_id: string
  name: string
  alt_name: string
  mass: string
  target: string
  comment: string
  section: string
  postavka: string
  nomencl_cod: string
  part_cod: string
  postavshik: string
  urgent: boolean
  time_in: string
  time_out: string
  status_id: string
  simple_status: boolean
  protocol_id: string
  user_id: string
}

const open = ref(false)
const loading = ref(false)
const naprsLoading = ref(false)
const obrTypesLoading = ref(false)
const naprsOptions = ref<SelectOption[]>([])
const obrTypesOptions = ref<SelectOption[]>([])
const api = useApiClient()
const toast = useToast()

const getInitialState = (): FormState => ({
  month: String(now.getMonth() + 1),
  id_month: String(now.getMonth() + 1),
  year: String(now.getFullYear()),
  napr_id: '',
  obr_type_id: '',
  name: '',
  alt_name: '',
  mass: '',
  target: '',
  comment: '',
  section: '',
  postavka: '',
  nomencl_cod: '',
  part_cod: '',
  postavshik: '',
  urgent: false,
  time_in: '',
  time_out: '',
  status_id: '3',
  simple_status: false,
  protocol_id: '',
  user_id: ''
})

const state = reactive<FormState>(getInitialState())

function resetState() {
  Object.assign(state, getInitialState())

  if (naprsOptions.value.length > 0) {
    state.napr_id = naprsOptions.value[0]?.value || ''
  }

  if (obrTypesOptions.value.length > 0) {
    state.obr_type_id = obrTypesOptions.value[0]?.value || ''
  }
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
  if (typeof value === 'string') {
    return value.trim() ? [value] : []
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return [String(value)]
  }

  if (Array.isArray(value)) {
    return value.flatMap(item => extractErrorMessages(item))
  }

  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>

    if (typeof record.message === 'string' && record.message.trim()) {
      return [record.message]
    }

    if (typeof record.error === 'string' && record.error.trim()) {
      return [record.error]
    }

    return Object.values(record).flatMap(item => extractErrorMessages(item))
  }

  return []
}

function getErrorDescription(error: unknown) {
  const apiError = error as {
    data?: unknown
    message?: string
    statusMessage?: string
  }

  const messages = extractErrorMessages(apiError?.data)

  if (messages.length) {
    return [...new Set(messages)].join(' ')
  }

  return apiError?.message || apiError?.statusMessage || 'Не удалось создать образец.'
}

async function loadObrTypesOptions() {
  if (obrTypesLoading.value) {
    return
  }

  obrTypesLoading.value = true

  try {
    const response = await api.obrTypes.getAll()

    obrTypesOptions.value = response.data
      .filter((item: ObrTypes) => !item.deleted)
      .map((item: ObrTypes) => ({
        label: item.name,
        value: String(item.id)
      }))

    if (!state.obr_type_id && obrTypesOptions.value.length > 0) {
      state.obr_type_id = obrTypesOptions.value[0]?.value || ''
    }
  } catch (error) {
    toast.add({
      title: 'Ошибка загрузки типов',
      description: getErrorDescription(error),
      color: 'error'
    })
  } finally {
    obrTypesLoading.value = false
  }
}

async function loadNaprsOptions() {
  if (naprsLoading.value) {
    return
  }

  naprsLoading.value = true

  try {
    const response = await api.naprs.getAll()

    naprsOptions.value = response.data
      .filter((item: Naprs) => !item.deleted)
      .map((item: Naprs) => ({
        label: `Направление #${item.id}`,
        value: String(item.id)
      }))

    if (!state.napr_id && naprsOptions.value.length > 0) {
      state.napr_id = naprsOptions.value[0]?.value || ''
    }
  } catch (error) {
    toast.add({
      title: 'Ошибка загрузки направлений',
      description: getErrorDescription(error),
      color: 'error'
    })
  } finally {
    naprsLoading.value = false
  }
}

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true

  try {
    const payload: Partial<Obrs> = {
      id_month: Number(event.data.month),
      month: Number(event.data.month),
      year: Number(event.data.year),
      napr_id: Number(event.data.napr_id),
      obr_type_id: Number(event.data.obr_type_id),
      name: event.data.name.trim(),
      alt_name: event.data.alt_name.trim(),
      mass: toOptionalString(event.data.mass || ''),
      target: toOptionalString(event.data.target || ''),
      comment: toOptionalString(event.data.comment || ''),
      section: toOptionalString(event.data.section || ''),
      postavka: toOptionalString(event.data.postavka || ''),
      nomencl_cod: toOptionalString(event.data.nomencl_cod || ''),
      part_cod: toOptionalString(event.data.part_cod || ''),
      postavshik: toOptionalString(event.data.postavshik || ''),
      urgent: event.data.urgent,
      time_in: formatDateTimeForApi(event.data.time_in || ''),
      time_out: formatDateTimeForApi(event.data.time_out || ''),
      status_id: Number(event.data.status_id),
      simple_status: event.data.simple_status,
      protocol_id: toOptionalNumber(String(event.data.protocol_id ?? '')),
      user_id: toOptionalNumber(String(event.data.user_id ?? '')),
      deleted: false
    }

    await api.obrs.create(payload)
    await refreshNuxtData('obrs')

    toast.add({
      title: 'Образец создан',
      description: `Образец "${payload.name}" успешно добавлен.`,
      color: 'success'
    })

    open.value = false
    resetState()
  } catch (error) {
    toast.add({
      title: 'Ошибка создания',
      description: getErrorDescription(error),
      color: 'error'
    })
  } finally {
    loading.value = false
  }
}

watch(open, async (value) => {
  if (value) {
    await Promise.all([
      loadNaprsOptions(),
      loadObrTypesOptions()
    ])
  }

  if (!value && !loading.value) {
    resetState()
  }
})

onMounted(() => {
  loadNaprsOptions()
  loadObrTypesOptions()
})
</script>

<template>
  <UModal
    v-model:open="open"
    title="Новый образец"
    description="Создайте новую запись образца с основными и служебными параметрами."
    :ui="{
      content: 'sm:max-w-5xl',
      body: 'p-0'
    }"
  >
    <UButton
      label="Новый образец"
      icon="i-lucide-plus"
      color="primary"
      variant="solid"
    />

    <template #body>
      <div class="space-y-6 p-6">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div class="flex items-start gap-4">
            <div class="flex size-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
              <UIcon name="i-lucide-flask-conical" class="size-7" />
            </div>

            <div>
              <h3 class="text-xl font-semibold text-highlighted">
                Создание нового образца
              </h3>
              <p class="mt-1 text-sm text-muted">
                Заполните ключевые данные, и запись сразу появится в таблице образцов.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap gap-2">
            <UBadge :color="state.urgent ? 'error' : 'neutral'" variant="soft">
              {{ state.urgent ? 'Срочный образец' : 'Обычный образец' }}
            </UBadge>
            <UBadge :color="state.simple_status ? 'success' : 'warning'" variant="soft">
              {{ state.simple_status ? 'Завершён' : 'В работе' }}
            </UBadge>
          </div>
        </div>

        <UForm
          :schema="schema"
          :state="state"
          class="space-y-6"
          @submit="onSubmit"
        >
          <div class="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-file-pen-line" class="size-5 text-primary-500" />
                  Основные данные
                </h4>

                <div class="grid gap-4 md:grid-cols-2">
                  <UFormField label="Наименование" name="name" required class="md:col-span-2">
                    <UInput
                      v-model="state.name"
                      class="w-full"
                      placeholder="Наименование образца"
                    />
                  </UFormField>

                  <UFormField label="Альтернативное имя" name="alt_name" required>
                    <UInput
                      v-model="state.alt_name"
                      class="w-full"
                      placeholder="Дополнительное название"
                    />
                  </UFormField>

                  <UFormField label="Тип образца" name="obr_type_id" required>
                    <USelect
                      v-model="state.obr_type_id"
                      :items="obrTypesOptions"
                      :loading="obrTypesLoading"
                      class="w-full"
                    />
                  </UFormField>

                  <UFormField label="Направление" name="napr_id" required>
                    <USelect
                      v-model="state.napr_id"
                      :items="naprsOptions"
                      :loading="naprsLoading"
                      class="w-full"
                    />
                  </UFormField>

                  <UFormField label="Цель исследования" name="target">
                    <UInput
                      v-model="state.target"
                      class="w-full"
                      placeholder="Укажите цель"
                    />
                  </UFormField>

                  <UFormField label="Масса" name="mass">
                    <UInput
                      v-model="state.mass"
                      class="w-full"
                      placeholder="Например, 0.5 кг"
                    />
                  </UFormField>

                  <UFormField label="Секция" name="section">
                    <UInput
                      v-model="state.section"
                      class="w-full"
                      placeholder="Секция"
                    />
                  </UFormField>

                  <UFormField label="Поставка" name="postavka">
                    <UInput
                      v-model="state.postavka"
                      class="w-full"
                      placeholder="Поставка"
                    />
                  </UFormField>

                  <UFormField label="Поставщик" name="postavshik" class="md:col-span-2">
                    <UInput
                      v-model="state.postavshik"
                      class="w-full"
                      placeholder="Наименование поставщика"
                    />
                  </UFormField>
                </div>
              </div>

              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-message-square-text" class="size-5 text-primary-500" />
                  Комментарии и примечания
                </h4>

                <UFormField label="Комментарий" name="comment">
                  <UTextarea
                    v-model="state.comment"
                    class="w-full"
                    :rows="4"
                    autoresize
                    placeholder="Комментарий по образцу"
                  />
                </UFormField>
              </div>
            </div>

            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-calendar-range" class="size-5 text-primary-500" />
                  Временные параметры
                </h4>

                <div class="grid gap-4">
                  <UFormField label="Месяц" name="month" required>
                    <USelect
                      v-model="state.month"
                      :items="monthOptions"
                      class="w-full"
                    />
                  </UFormField>

                  <UFormField label="Год" name="year" required>
                    <UInput
                      v-model="state.year"
                      type="number"
                      class="w-full"
                      placeholder="2026"
                    />
                  </UFormField>

                  <UFormField label="Время приёма" name="time_in">
                    <UInput
                      v-model="state.time_in"
                      type="datetime-local"
                      class="w-full"
                    />
                  </UFormField>

                  <UFormField label="Время выпуска" name="time_out">
                    <UInput
                      v-model="state.time_out"
                      type="datetime-local"
                      class="w-full"
                    />
                  </UFormField>
                </div>
              </div>

              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-settings-2" class="size-5 text-primary-500" />
                  Служебные поля
                </h4>

                <div class="grid gap-4">
                  <UFormField label="Статус" name="status_id" required>
                    <USelect
                      v-model="state.status_id"
                      :items="statusOptions"
                      class="w-full"
                    />
                  </UFormField>

                  <UFormField label="ID протокола" name="protocol_id">
                    <UInput
                      v-model="state.protocol_id"
                      type="number"
                      class="w-full"
                      placeholder="Если уже связан"
                    />
                  </UFormField>

                  <UFormField label="ID пользователя" name="user_id">
                    <UInput
                      v-model="state.user_id"
                      type="number"
                      class="w-full"
                      placeholder="Ответственный пользователь"
                    />
                  </UFormField>

                  <UFormField label="Номенклатурный код" name="nomencl_cod">
                    <UInput
                      v-model="state.nomencl_cod"
                      class="w-full"
                      placeholder="Код"
                    />
                  </UFormField>

                  <UFormField label="Код партии" name="part_cod">
                    <UInput
                      v-model="state.part_cod"
                      class="w-full"
                      placeholder="Код партии"
                    />
                  </UFormField>
                </div>
              </div>

              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <div class="flex flex-col gap-4">
                  <label class="flex items-center justify-between gap-3 rounded-2xl border border-default bg-default p-4">
                    <div>
                      <p class="font-medium text-highlighted">Срочный образец</p>
                      <p class="text-sm text-muted">Отметьте, если образец нужно обработать приоритетно</p>
                    </div>
                    <UCheckbox v-model="state.urgent" />
                  </label>

                  <label class="flex items-center justify-between gap-3 rounded-2xl border border-default bg-default p-4">
                    <div>
                      <p class="font-medium text-highlighted">Завершено</p>
                      <p class="text-sm text-muted">Отметьте, если образец уже считается завершённым</p>
                    </div>
                    <UCheckbox v-model="state.simple_status" />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-3 border-t border-default pt-4">
            <UButton
              label="Отмена"
              color="neutral"
              variant="subtle"
              :disabled="loading"
              @click="open = false"
            />
            <UButton
              label="Создать образец"
              color="primary"
              variant="solid"
              type="submit"
              :loading="loading"
              icon="i-lucide-save"
            />
          </div>
        </UForm>
      </div>
    </template>
  </UModal>
</template>
