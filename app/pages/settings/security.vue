<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

const passwordSchema = z.object({
  current_password: z.string().min(1, 'Укажите текущий пароль'),
  new_password: z.string().min(8, 'Минимум 8 символов').max(100, 'Максимум 100 символов'),
  confirm_password: z.string().min(1, 'Подтвердите новый пароль')
}).superRefine((value, ctx) => {
  if (value.new_password !== value.confirm_password) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['confirm_password'],
      message: 'Пароли должны совпадать'
    })
  }

  if (value.current_password && value.current_password === value.new_password) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['new_password'],
      message: 'Новый пароль должен отличаться от текущего'
    })
  }
})

type PasswordSchema = z.output<typeof passwordSchema>

const api = useApiClient()
const toast = useToast()
const loading = ref(false)

const password = reactive<PasswordSchema>({
  current_password: '',
  new_password: '',
  confirm_password: ''
})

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

  return apiError?.message || apiError?.statusMessage || 'Не удалось изменить пароль.'
}

function resetPasswordForm() {
  password.current_password = ''
  password.new_password = ''
  password.confirm_password = ''
}

async function onSubmit(event: FormSubmitEvent<PasswordSchema>) {
  loading.value = true

  try {
    await api.auth.changePassword({
      current_password: event.data.current_password,
      new_password: event.data.new_password,
      confirm_password: event.data.confirm_password
    })

    resetPasswordForm()

    toast.add({
      title: 'Пароль изменён',
      description: 'Теперь для входа используйте новый пароль.',
      color: 'success'
    })
  } catch (error) {
    toast.add({
      title: 'Ошибка смены пароля',
      description: getErrorDescription(error),
      color: 'error'
    })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UPageCard
    title="Безопасность"
    description="Изменение пароля для вашей учётной записи."
    variant="subtle"
  >
    <UForm
      :schema="passwordSchema"
      :state="password"
      class="flex max-w-sm flex-col gap-4"
      @submit="onSubmit"
    >
      <UFormField label="Текущий пароль" name="current_password" required>
        <UInput
          v-model="password.current_password"
          type="password"
          autocomplete="current-password"
          class="w-full"
        />
      </UFormField>

      <UFormField label="Новый пароль" name="new_password" required>
        <UInput
          v-model="password.new_password"
          type="password"
          autocomplete="new-password"
          class="w-full"
        />
      </UFormField>

      <UFormField label="Подтверждение нового пароля" name="confirm_password" required>
        <UInput
          v-model="password.confirm_password"
          type="password"
          autocomplete="new-password"
          class="w-full"
        />
      </UFormField>

      <UButton
        label="Изменить пароль"
        icon="i-lucide-key-round"
        class="w-fit"
        type="submit"
        :loading="loading"
      />
    </UForm>
  </UPageCard>
</template>
