<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { Podrs, Users, UserTypes } from '~/types'

type SelectOption = { label: string; value: string }
type UserUpdatePayload = Partial<Users> & { confirm_password?: string }

const props = defineProps<{
  user: Users | null
}>()

const emit = defineEmits<{
  updated: []
}>()

const open = defineModel<boolean>('open', { default: false })

const api = useApiClient()
const toast = useToast()

const loading = ref(false)
const userTypesLoading = ref(false)
const podrsLoading = ref(false)

const numberField = z.union([z.string(), z.number()])

const schema = z.object({
  user_type_id: numberField.refine(value => Number(value) > 0, 'Выберите тип оператора'),
  podr_id: z.string().optional(),
  full_name: z.string().trim().min(1, 'Укажите ФИО').max(400, 'Максимум 400 символов'),
  user_cod: z.string().trim().min(1, 'Укажите код оператора').max(200, 'Максимум 200 символов'),
  username: z.string().trim().min(1, 'Укажите логин').max(100, 'Максимум 100 символов'),
  password: z.string().max(100, 'Максимум 100 символов').optional(),
  confirm_password: z.string().optional(),
  email: z.string().trim().email('Укажите корректный email').or(z.literal('')).optional(),
  reg: z.boolean(),
  center: z.boolean(),
  lab: z.boolean()
}).superRefine((value, ctx) => {
  const hasPassword = Boolean(value.password?.trim())
  const hasConfirmation = Boolean(value.confirm_password?.trim())

  if (hasPassword && value.password !== value.confirm_password) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['confirm_password'],
      message: 'Пароли должны совпадать'
    })
  }

  if (!hasPassword && hasConfirmation) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['password'],
      message: 'Введите новый пароль'
    })
  }
})

type Schema = z.output<typeof schema>

const userTypeOptions = ref<SelectOption[]>([])
const podrOptions = ref<SelectOption[]>([])

const state = reactive({
  user_type_id: '',
  podr_id: '',
  full_name: '',
  user_cod: '',
  username: '',
  password: '',
  confirm_password: '',
  email: '',
  reg: false,
  center: false,
  lab: false
})

function fillStateFromUser(user: Users) {
  state.user_type_id = String(user.user_type_id)
  state.podr_id = user.podr_id != null ? String(user.podr_id) : ''
  state.full_name = user.full_name ?? ''
  state.user_cod = user.user_cod ?? ''
  state.username = user.username
  state.password = ''
  state.confirm_password = ''
  state.email = user.email ?? ''
  state.reg = Boolean(user.reg)
  state.center = Boolean(user.center)
  state.lab = Boolean(user.lab)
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
  const apiError = error as { data?: unknown; message?: string; statusMessage?: string }
  const messages = extractErrorMessages(apiError?.data)

  if (messages.length) return [...new Set(messages)].join(' ')

  return apiError?.message || apiError?.statusMessage || 'Не удалось обновить пользователя.'
}

async function loadUserTypeOptions() {
  if (userTypesLoading.value) return
  userTypesLoading.value = true

  try {
    const response = await api.userTypes.getAll()
    userTypeOptions.value = response.data.map((item: UserTypes) => ({
      label: item.name,
      value: String(item.id)
    }))
  } catch (error) {
    toast.add({ title: 'Ошибка загрузки ролей', description: getErrorDescription(error), color: 'error' })
  } finally {
    userTypesLoading.value = false
  }
}

async function loadPodrOptions() {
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
    toast.add({ title: 'Ошибка загрузки подразделений', description: getErrorDescription(error), color: 'error' })
  } finally {
    podrsLoading.value = false
  }
}

async function onSubmit(event: FormSubmitEvent<Schema>) {
  if (!props.user) return

  loading.value = true

  try {
    const payload: UserUpdatePayload = {
      user_type_id: Number(event.data.user_type_id),
      podr_id: toOptionalNumber(event.data.podr_id || ''),
      full_name: event.data.full_name.trim(),
      user_cod: event.data.user_cod.trim(),
      username: event.data.username.trim(),
      email: toOptionalString(event.data.email || ''),
      reg: event.data.reg,
      center: event.data.center,
      lab: event.data.lab
    }

    if (event.data.password?.trim()) {
      payload.password = event.data.password
      payload.confirm_password = event.data.confirm_password?.trim() || ''
    }

    await api.users.update(props.user.id, payload)
    await refreshNuxtData('users')

    toast.add({
      title: 'Пользователь обновлён',
      description: `Изменения для пользователя #${props.user.id} сохранены.`,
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
    if (!value || !props.user) return

    await Promise.all([loadUserTypeOptions(), loadPodrOptions()])
    fillStateFromUser(props.user)
  }
)

watch(
  () => props.user,
  (value) => {
    if (value && open.value) {
      fillStateFromUser(value)
    }
  }
)
</script>

<template>
  <UModal
    v-model:open="open"
    :title="user ? `Редактирование пользователя #${user.id}` : 'Редактирование пользователя'"
    description="Обновите профиль сотрудника, его роль и параметры доступа."
    :ui="{ content: 'sm:max-w-5xl', body: 'p-0' }"
  >
    <template #body>
      <div v-if="user" class="space-y-6 p-6">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div class="flex items-start gap-4">
            <div class="flex size-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
              <UIcon name="i-lucide-user-cog" class="size-7" />
            </div>
            <div>
              <h3 class="text-xl font-semibold text-highlighted">{{ user.full_name || user.username }}</h3>
              <p class="mt-1 text-sm text-muted">{{ user.user_type_name || `Тип #${user.user_type_id}` }} · {{ user.username }}</p>
            </div>
          </div>

          <UBadge color="neutral" variant="soft">
            ID {{ user.id }}
          </UBadge>
        </div>

        <UForm :schema="schema" :state="state" class="space-y-6" @submit="onSubmit">
          <div class="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-briefcase-business" class="size-5 text-primary-500" />
                  Основная информация
                </h4>

                <div class="grid gap-4 md:grid-cols-2">
                  <UFormField label="Тип оператора" name="user_type_id" required>
                    <USelect v-model="state.user_type_id" :items="userTypeOptions" :loading="userTypesLoading" class="w-full" />
                  </UFormField>

                  <UFormField label="Подразделение" name="podr_id">
                    <USelect v-model="state.podr_id" :items="podrOptions" :loading="podrsLoading" class="w-full" />
                  </UFormField>

                  <UFormField label="ФИО" name="full_name" required>
                    <UInput v-model="state.full_name" class="w-full" />
                  </UFormField>

                  <UFormField label="Код оператора" name="user_cod" required>
                    <UInput v-model="state.user_cod" class="w-full" />
                  </UFormField>

                  <UFormField label="Email" name="email" class="md:col-span-2">
                    <UInput v-model="state.email" type="email" class="w-full" />
                  </UFormField>
                </div>
              </div>

              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-key-round" class="size-5 text-primary-500" />
                  Учётные данные
                </h4>

                <div class="grid gap-4 md:grid-cols-2">
                  <UFormField label="Логин" name="username" required class="md:col-span-2">
                    <UInput v-model="state.username" class="w-full" />
                  </UFormField>

                  <UFormField label="Новый пароль" name="password">
                    <UInput v-model="state.password" type="password" class="w-full" />
                  </UFormField>

                  <UFormField label="Подтверждение пароля" name="confirm_password">
                    <UInput v-model="state.confirm_password" type="password" class="w-full" />
                  </UFormField>
                </div>
              </div>
            </div>

            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-badge-check" class="size-5 text-primary-500" />
                  Роли и флаги
                </h4>

                <div class="space-y-3">
                  <label class="flex items-center justify-between gap-3 rounded-2xl border border-default bg-default p-4">
                    <div>
                      <p class="font-medium text-highlighted">Регистратор</p>
                      <p class="text-sm text-muted">Отметьте, если пользователь работает как регистратор</p>
                    </div>
                    <USwitch v-model="state.reg" />
                  </label>

                  <label class="flex items-center justify-between gap-3 rounded-2xl border border-default bg-default p-4">
                    <div>
                      <p class="font-medium text-highlighted">Руководитель центра</p>
                      <p class="text-sm text-muted">Временный руководитель центра</p>
                    </div>
                    <USwitch v-model="state.center" />
                  </label>

                  <label class="flex items-center justify-between gap-3 rounded-2xl border border-default bg-default p-4">
                    <div>
                      <p class="font-medium text-highlighted">Руководитель лаборатории</p>
                      <p class="text-sm text-muted">Временный руководитель лаборатории</p>
                    </div>
                    <USwitch v-model="state.lab" />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-3 border-t border-default pt-4">
            <UButton label="Отмена" color="neutral" variant="subtle" @click="open = false" />
            <UButton type="submit" label="Сохранить" icon="i-lucide-save" :loading="loading" />
          </div>
        </UForm>
      </div>

      <div v-else class="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div class="mb-4 flex size-16 items-center justify-center rounded-2xl bg-default text-muted ring-1 ring-default">
          <UIcon name="i-lucide-search-x" class="size-8" />
        </div>
        <h3 class="text-lg font-semibold text-highlighted">Пользователь не выбран</h3>
        <p class="mt-1 max-w-sm text-sm text-muted">Выберите пользователя в таблице, чтобы изменить его карточку.</p>
      </div>
    </template>
  </UModal>
</template>
