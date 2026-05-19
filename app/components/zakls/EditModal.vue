<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { Zakls } from '~/types'

const props = defineProps<{
  zakl: Zakls | null
}>()

const emit = defineEmits<{
  updated: []
}>()

const open = defineModel<boolean>('open', { default: false })
const loading = ref(false)

const api = useApiClient()
const toast = useToast()

const schema = z.object({
  name: z.string().trim().min(1, 'Укажите название заключения').max(255, 'Максимум 255 символов'),
  text: z.string().trim().optional()
})

type Schema = z.output<typeof schema>

const state = reactive({
  name: '',
  text: ''
})

function fillStateFromZakl(zakl: Zakls) {
  state.name = zakl.name ?? ''
  state.text = zakl.text ?? ''
}

function toOptionalString(value: string) {
  const normalizedValue = value.trim()
  return normalizedValue ? normalizedValue : null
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
  return apiError?.message || apiError?.statusMessage || 'Не удалось обновить заключение.'
}

async function onSubmit(event: FormSubmitEvent<Schema>) {
  if (!props.zakl) return

  loading.value = true

  try {
    await api.zakls.update(props.zakl.id, {
      name: event.data.name.trim(),
      text: toOptionalString(event.data.text || '')
    })
    await refreshNuxtData('zakls')

    toast.add({
      title: 'Заключение обновлено',
      description: `Изменения для записи #${props.zakl.id} сохранены.`,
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

watch(() => open.value, (value) => {
  if (value && props.zakl) {
    fillStateFromZakl(props.zakl)
  }
})

watch(() => props.zakl, (value) => {
  if (value && open.value) {
    fillStateFromZakl(value)
  }
})
</script>

<template>
  <UModal
    v-model:open="open"
    :title="zakl ? `Редактирование заключения #${zakl.id}` : 'Редактирование заключения'"
    description="Обновите название и текст заключения."
    :ui="{ content: 'sm:max-w-3xl', body: 'p-0' }"
  >
    <template #body>
      <div v-if="zakl" class="space-y-6 p-6">
        <div class="flex items-start justify-between gap-4">
          <div class="flex items-start gap-4">
            <div class="flex size-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
              <UIcon name="i-lucide-pencil-line" class="size-7" />
            </div>
            <div>
              <h3 class="text-xl font-semibold text-highlighted">{{ zakl.name }}</h3>
              <p class="mt-1 text-sm text-muted">Карточка заключения #{{ zakl.id }}</p>
            </div>
          </div>

          <UBadge color="neutral" variant="soft">ID {{ zakl.id }}</UBadge>
        </div>

        <UForm :schema="schema" :state="state" class="space-y-6" @submit="onSubmit">
          <div class="rounded-3xl border border-default bg-default/40 p-5">
            <div class="grid gap-4">
              <UFormField label="Название" name="name" required>
                <UInput v-model="state.name" class="w-full" />
              </UFormField>

              <UFormField label="Текст заключения" name="text">
                <UTextarea v-model="state.text" :rows="8" autoresize class="w-full" />
              </UFormField>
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
