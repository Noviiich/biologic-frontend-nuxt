<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { Targets } from '~/types'

const props = defineProps<{
  target: Targets | null
}>()

const emit = defineEmits<{
  updated: []
}>()

const open = defineModel<boolean>('open', { default: false })
const loading = ref(false)

const api = useApiClient()
const toast = useToast()

const schema = z.object({
  name: z.string().trim().min(1, 'Укажите название цели').max(1000, 'Максимум 1000 символов'),
  comment: z.string().trim().optional()
})

type Schema = z.output<typeof schema>

const state = reactive({
  name: '',
  comment: ''
})

function fillStateFromTarget(target: Targets) {
  state.name = target.name ?? ''
  state.comment = target.comment ?? ''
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
  const apiError = error as { data?: unknown; message?: string; statusMessage?: string }
  const messages = extractErrorMessages(apiError?.data)

  if (messages.length) {
    return [...new Set(messages)].join(' ')
  }

  return apiError?.message || apiError?.statusMessage || 'Не удалось обновить цель исследования.'
}

async function onSubmit(event: FormSubmitEvent<Schema>) {
  if (!props.target) return

  loading.value = true

  try {
    const payload: Partial<Targets> = {
      name: event.data.name.trim(),
      comment: toOptionalString(event.data.comment || '')
    }

    await api.targets.update(props.target.id, payload)
    await refreshNuxtData('targets')

    toast.add({
      title: 'Цель обновлена',
      description: `Изменения для цели #${props.target.id} сохранены.`,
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
  (value) => {
    if (value && props.target) {
      fillStateFromTarget(props.target)
    }
  }
)

watch(
  () => props.target,
  (value) => {
    if (value && open.value) {
      fillStateFromTarget(value)
    }
  }
)
</script>

<template>
  <UModal
    v-model:open="open"
    :title="target ? `Редактирование цели #${target.id}` : 'Редактирование цели'"
    description="Обновите название и комментарий для цели исследования."
    :ui="{ content: 'sm:max-w-3xl', body: 'p-0' }"
  >
    <template #body>
      <div v-if="target" class="space-y-6 p-6">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div class="flex items-start gap-4">
            <div class="flex size-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
              <UIcon name="i-lucide-pencil-ruler" class="size-7" />
            </div>
            <div>
              <h3 class="text-xl font-semibold text-highlighted">{{ target.name }}</h3>
              <p class="mt-1 text-sm text-muted">Карточка цели #{{ target.id }}</p>
            </div>
          </div>

          <UBadge color="neutral" variant="soft">
            ID {{ target.id }}
          </UBadge>
        </div>

        <UForm :schema="schema" :state="state" class="space-y-6" @submit="onSubmit">
          <div class="rounded-3xl border border-default bg-default/40 p-5">
            <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
              <UIcon name="i-lucide-file-pen-line" class="size-5 text-primary-500" />
              Основные данные
            </h4>

            <div class="grid gap-4">
              <UFormField label="Название цели" name="name" required>
                <UInput v-model="state.name" class="w-full" />
              </UFormField>

              <UFormField label="Комментарий" name="comment">
                <UTextarea v-model="state.comment" :rows="6" autoresize class="w-full" />
              </UFormField>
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
        <h3 class="text-lg font-semibold text-highlighted">Цель не выбрана</h3>
        <p class="mt-1 max-w-sm text-sm text-muted">Выберите запись в таблице, чтобы изменить её.</p>
      </div>
    </template>
  </UModal>
</template>
