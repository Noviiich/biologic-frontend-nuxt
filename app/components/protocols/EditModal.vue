<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { Protocols, ProtocolTypes, Zakls } from '~/types'

const props = defineProps<{
  protocol: Protocols | null
}>()

const emit = defineEmits<{
  updated: []
}>()

const open = defineModel<boolean>('open', { default: false })

const api = useApiClient()
const toast = useToast()

const loading = ref(false)
const zaklsLoading = ref(false)
const protocolTypesLoading = ref(false)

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
  year: '',
  zakl_id: '',
  protocol_type_id: '',
  ex_num: '',
  file_name: '',
  file_vyp_name: '',
  user_id: '',
  simple_status: false
})

function fillStateFromProtocol(protocol: Protocols) {
  state.id_year = String(protocol.id_year ?? '')
  state.year = String(protocol.year ?? '')
  state.zakl_id = String(protocol.zakl_id ?? '')
  state.protocol_type_id = String(protocol.protocol_type_id ?? '')
  state.ex_num = protocol.ex_num != null ? String(protocol.ex_num) : ''
  state.file_name = protocol.file_name ?? ''
  state.file_vyp_name = protocol.file_vyp_name ?? ''
  state.user_id = protocol.user_id != null ? String(protocol.user_id) : ''
  state.simple_status = Boolean(protocol.simple_status)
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

  return apiError?.message || apiError?.statusMessage || 'Не удалось обновить протокол.'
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
  if (!props.protocol) return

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
      simple_status: event.data.simple_status
    }

    await api.protocols.update(props.protocol.id, payload)
    await refreshNuxtData('protocols')

    toast.add({
      title: 'Протокол обновлён',
      description: `Изменения для протокола #${props.protocol.id} сохранены.`,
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
    if (!value || !props.protocol) return

    await Promise.all([
      loadZaklsOptions(),
      loadProtocolTypesOptions()
    ])

    fillStateFromProtocol(props.protocol)
  }
)

watch(
  () => props.protocol,
  (value) => {
    if (value && open.value) {
      fillStateFromProtocol(value)
    }
  }
)
</script>

<template>
  <UModal
    v-model:open="open"
    :title="protocol ? `Редактирование протокола #${protocol.id}` : 'Редактирование протокола'"
    description="Обновите параметры протокола и сохраните изменения."
    :ui="{
      content: 'sm:max-w-4xl',
      body: 'p-0'
    }"
  >
    <template #body>
      <div v-if="protocol" class="space-y-6 p-6">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div class="flex items-start gap-4">
            <div class="flex size-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
              <UIcon name="i-lucide-pencil-line" class="size-7" />
            </div>

            <div>
              <h3 class="text-xl font-semibold text-highlighted">
                Протокол #{{ protocol.id }}
              </h3>
              <p class="mt-1 text-sm text-muted">
                {{ protocol.protocol_type_name ?? `Тип #${protocol.protocol_type_id}` }} · {{ protocol.zakl_name ?? `Заключение #${protocol.zakl_id}` }}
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
                    <UInput v-model="state.id_year" type="number" class="w-full" />
                  </UFormField>

                  <UFormField label="Год" name="year" required>
                    <UInput v-model="state.year" type="number" class="w-full" />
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
                    <UInput v-model="state.ex_num" type="number" class="w-full" />
                  </UFormField>

                  <UFormField label="ID пользователя" name="user_id">
                    <UInput v-model="state.user_id" type="number" class="w-full" />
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
                    <UInput v-model="state.file_name" class="w-full" />
                  </UFormField>

                  <UFormField label="Файл выпуска" name="file_vyp_name">
                    <UInput v-model="state.file_vyp_name" class="w-full" />
                  </UFormField>
                </div>
              </div>

              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <label class="flex items-center justify-between gap-3 rounded-2xl border border-default bg-default p-4">
                  <div>
                    <p class="font-medium text-highlighted">Завершён</p>
                    <p class="text-sm text-muted">Отметьте, если протокол оформлен окончательно</p>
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
              label="Сохранить изменения"
              color="primary"
              variant="solid"
              type="submit"
              :loading="loading"
              icon="i-lucide-save"
            />
          </div>
        </UForm>
      </div>

      <div v-else class="p-6 text-sm text-muted">
        Для редактирования выберите протокол в таблице.
      </div>
    </template>
  </UModal>
</template>
