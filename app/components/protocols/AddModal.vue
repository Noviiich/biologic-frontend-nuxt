<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { Protocols, ProtocolTypes, Zakls } from '~/types'

const open = ref(false)
const loading = ref(false)
const zaklsLoading = ref(false)
const protocolTypesLoading = ref(false)

const api = useApiClient()
const toast = useToast()

const selectNumberField = z.union([z.string(), z.number()])

const schema = z.object({
  id_year: selectNumberField.refine(value => Number(value) > 0, 'Укажите номер протокола за год'),
  year: selectNumberField.refine(value => Number(value) >= 2000 && Number(value) <= 2100, 'Некорректный год'),
  zakl_id: selectNumberField.refine(value => Number(value) > 0, 'Выберите заключение'),
  protocol_type_id: selectNumberField.refine(value => Number(value) > 0, 'Выберите тип протокола'),
  ex_num: z.string().optional(),
  file_name: z.string().max(1000, 'Максимум 1000 символов').optional(),
  file_vyp_name: z.string().max(1000, 'Максимум 1000 символов').optional(),
  user_id: z.string().optional(),
  simple_status: z.boolean()
})

type Schema = z.output<typeof schema>

type SelectOption = {
  label: string
  value: string
}

type FormState = {
  id_year: string
  year: string
  zakl_id: string
  protocol_type_id: string
  ex_num: string
  file_name: string
  file_vyp_name: string
  user_id: string
  simple_status: boolean
}

const zaklsOptions = ref<SelectOption[]>([])
const protocolTypesOptions = ref<SelectOption[]>([])

const state = reactive<FormState>({
  id_year: '',
  year: String(new Date().getFullYear()),
  zakl_id: '',
  protocol_type_id: '',
  ex_num: '',
  file_name: '',
  file_vyp_name: '',
  user_id: '',
  simple_status: false
})

function resetState() {
  state.id_year = ''
  state.year = String(new Date().getFullYear())
  state.zakl_id = zaklsOptions.value[0]?.value || ''
  state.protocol_type_id = protocolTypesOptions.value[0]?.value || ''
  state.ex_num = ''
  state.file_name = ''
  state.file_vyp_name = ''
  state.user_id = ''
  state.simple_status = false
}

function toOptionalNumber(value: string) {
  const normalizedValue = value.trim()
  return normalizedValue ? Number(normalizedValue) : undefined
}

function toOptionalString(value: string) {
  const normalizedValue = value.trim()
  return normalizedValue ? normalizedValue : undefined
}

function extractErrorMessages(value: unknown): string[] {
  if (typeof value === 'string') return value.trim() ? [value] : []
  if (typeof value === 'number' || typeof value === 'boolean') return [String(value)]
  if (Array.isArray(value)) return value.flatMap(item => extractErrorMessages(item))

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

  return apiError?.message || apiError?.statusMessage || 'Не удалось создать протокол.'
}

async function loadZaklsOptions() {
  if (zaklsLoading.value) return

  zaklsLoading.value = true

  try {
    const response = await api.zakls.getAll()

    zaklsOptions.value = response.data
      .filter((item: Zakls) => !item.deleted)
      .map((item: Zakls) => ({
        label: item.name,
        value: String(item.id)
      }))

    if (!state.zakl_id && zaklsOptions.value.length > 0) {
      state.zakl_id = zaklsOptions.value[0]?.value || ''
    }
  } catch (error) {
    toast.add({
      title: 'Ошибка загрузки заключений',
      description: getErrorDescription(error),
      color: 'error'
    })
  } finally {
    zaklsLoading.value = false
  }
}

async function loadProtocolTypesOptions() {
  if (protocolTypesLoading.value) return

  protocolTypesLoading.value = true

  try {
    const response = await api.protocolTypes.getAll()

    protocolTypesOptions.value = response.data
      .filter((item: ProtocolTypes) => !item.deleted)
      .map((item: ProtocolTypes) => ({
        label: item.name,
        value: String(item.id)
      }))

    if (!state.protocol_type_id && protocolTypesOptions.value.length > 0) {
      state.protocol_type_id = protocolTypesOptions.value[0]?.value || ''
    }
  } catch (error) {
    toast.add({
      title: 'Ошибка загрузки типов',
      description: getErrorDescription(error),
      color: 'error'
    })
  } finally {
    protocolTypesLoading.value = false
  }
}

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true

  try {
    const payload: Partial<Protocols> = {
      id_year: Number(event.data.id_year),
      year: Number(event.data.year),
      zakl_id: Number(event.data.zakl_id),
      protocol_type_id: Number(event.data.protocol_type_id),
      ex_num: toOptionalNumber(event.data.ex_num || '') ?? null,
      file_name: toOptionalString(event.data.file_name || '') ?? null,
      file_vyp_name: toOptionalString(event.data.file_vyp_name || '') ?? null,
      user_id: toOptionalNumber(event.data.user_id || '') ?? null,
      simple_status: event.data.simple_status,
      deleted: false
    }

    await api.protocols.create(payload)
    await refreshNuxtData('protocols')

    toast.add({
      title: 'Протокол создан',
      description: `Протокол #${payload.id_year} успешно добавлен.`,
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
      loadZaklsOptions(),
      loadProtocolTypesOptions()
    ])
  }

  if (!value && !loading.value) {
    resetState()
  }
})

onMounted(() => {
  loadZaklsOptions()
  loadProtocolTypesOptions()
})
</script>

<template>
  <UModal
    v-model:open="open"
    title="Новый протокол"
    description="Создайте новый протокол и заполните основные параметры."
    :ui="{
      content: 'sm:max-w-4xl',
      body: 'p-0'
    }"
  >
    <UButton
      label="Новый протокол"
      icon="i-lucide-plus"
      color="primary"
      variant="solid"
    />

    <template #body>
      <div class="space-y-6 p-6">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div class="flex items-start gap-4">
            <div class="flex size-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
              <UIcon name="i-lucide-file-plus-2" class="size-7" />
            </div>

            <div>
              <h3 class="text-xl font-semibold text-highlighted">
                Создание нового протокола
              </h3>
              <p class="mt-1 text-sm text-muted">
                Заполните идентификаторы, тип протокола и сопроводительные поля.
              </p>
            </div>
          </div>

          <UBadge :color="state.simple_status ? 'success' : 'warning'" variant="soft">
            {{ state.simple_status ? 'Завершён' : 'Черновик' }}
          </UBadge>
        </div>

        <UForm
          :schema="schema"
          :state="state"
          class="space-y-6"
          @submit="onSubmit"
        >
          <div class="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-file-text" class="size-5 text-primary-500" />
                  Основные параметры
                </h4>

                <div class="grid gap-4 md:grid-cols-2">
                  <UFormField label="№ за год" name="id_year" required>
                    <UInput
                      v-model="state.id_year"
                      type="number"
                      class="w-full"
                      placeholder="Например, 884"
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

                  <UFormField label="Заключение" name="zakl_id" required>
                    <USelect
                      v-model="state.zakl_id"
                      :items="zaklsOptions"
                      :loading="zaklsLoading"
                      class="w-full"
                    />
                  </UFormField>

                  <UFormField label="Тип протокола" name="protocol_type_id" required>
                    <USelect
                      v-model="state.protocol_type_id"
                      :items="protocolTypesOptions"
                      :loading="protocolTypesLoading"
                      class="w-full"
                    />
                  </UFormField>

                  <UFormField label="Экз. №" name="ex_num">
                    <UInput
                      v-model="state.ex_num"
                      type="number"
                      class="w-full"
                      placeholder="Номер экземпляра"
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
                </div>
              </div>
            </div>

            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-paperclip" class="size-5 text-primary-500" />
                  Файлы и статус
                </h4>

                <div class="grid gap-4">
                  <UFormField label="Основной файл" name="file_name">
                    <UInput
                      v-model="state.file_name"
                      class="w-full"
                      placeholder="Имя файла протокола"
                    />
                  </UFormField>

                  <UFormField label="Файл выпуска" name="file_vyp_name">
                    <UInput
                      v-model="state.file_vyp_name"
                      class="w-full"
                      placeholder="Имя файла выпуска"
                    />
                  </UFormField>
                </div>
              </div>

              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <label class="flex items-center justify-between gap-3 rounded-2xl border border-default bg-default p-4">
                  <div>
                    <p class="font-medium text-highlighted">Завершён</p>
                    <p class="text-sm text-muted">Отметьте, если протокол уже оформлен окончательно</p>
                  </div>
                  <UCheckbox v-model="state.simple_status" />
                </label>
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
              label="Создать протокол"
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
