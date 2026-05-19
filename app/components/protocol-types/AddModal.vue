<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { ProtocolTypes } from '~/types'

const open = ref(false)
const loading = ref(false)

const api = useApiClient()
const toast = useToast()

const schema = z.object({
  name: z.string().trim().min(1, 'Укажите название типа протокола').max(255, 'Максимум 255 символов')
})

type Schema = z.output<typeof schema>

const state = reactive({
  name: ''
})

function resetState() {
  state.name = ''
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
  return apiError?.message || apiError?.statusMessage || 'Не удалось создать тип протокола.'
}

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true

  try {
    const payload: Partial<ProtocolTypes> = {
      name: event.data.name.trim(),
      deleted: false
    }

    await api.protocolTypes.create(payload)
    await refreshNuxtData('protocol-types')

    toast.add({
      title: 'Тип протокола создан',
      description: 'Новая запись успешно добавлена.',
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

watch(open, (value) => {
  if (!value && !loading.value) {
    resetState()
  }
})
</script>

<template>
  <UModal
    v-model:open="open"
    title="Новый тип протокола"
    description="Добавьте новый тип протокола в справочник."
    :ui="{ content: 'sm:max-w-2xl', body: 'p-0' }"
  >
    <UButton label="Новый тип" icon="i-lucide-plus" color="primary" />

    <template #body>
      <div class="space-y-6 p-6">
        <div class="flex items-start gap-4">
          <div class="flex size-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
            <UIcon name="i-lucide-files" class="size-7" />
          </div>
          <div>
            <h3 class="text-xl font-semibold text-highlighted">Создание типа протокола</h3>
            <p class="mt-1 text-sm text-muted">Новый тип будет доступен при создании протоколов.</p>
          </div>
        </div>

        <UForm :schema="schema" :state="state" class="space-y-6" @submit="onSubmit">
          <div class="rounded-3xl border border-default bg-default/40 p-5">
            <UFormField label="Название" name="name" required>
              <UInput v-model="state.name" placeholder="Например, Лабораторный протокол" class="w-full" />
            </UFormField>
          </div>

          <div class="flex justify-end gap-3 border-t border-default pt-4">
            <UButton label="Отмена" color="neutral" variant="subtle" @click="open = false" />
            <UButton type="submit" label="Создать" icon="i-lucide-save" :loading="loading" />
          </div>
        </UForm>
      </div>
    </template>
  </UModal>
</template>
