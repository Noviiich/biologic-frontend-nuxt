<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { ObrTypes } from '~/types'

const props = defineProps<{
  obrType: ObrTypes | null
}>()

const emit = defineEmits<{
  updated: []
}>()

const open = defineModel<boolean>('open', { default: false })
const loading = ref(false)

const api = useApiClient()
const toast = useToast()

const schema = z.object({
  name: z.string().trim().min(1, 'Укажите название типа образца').max(255, 'Максимум 255 символов')
})

type Schema = z.output<typeof schema>

const state = reactive({
  name: ''
})

function fillStateFromObrType(obrType: ObrTypes) {
  state.name = obrType.name ?? ''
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

  return apiError?.message || apiError?.statusMessage || 'Не удалось обновить тип образца.'
}

async function onSubmit(event: FormSubmitEvent<Schema>) {
  if (!props.obrType) return

  loading.value = true

  try {
    await api.obrTypes.update(props.obrType.id, {
      name: event.data.name.trim()
    })
    await refreshNuxtData('obr-types')

    toast.add({
      title: 'Тип образца обновлён',
      description: `Изменения для записи #${props.obrType.id} сохранены.`,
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
  if (value && props.obrType) {
    fillStateFromObrType(props.obrType)
  }
})

watch(() => props.obrType, (value) => {
  if (value && open.value) {
    fillStateFromObrType(value)
  }
})
</script>

<template>
  <UModal
    v-model:open="open"
    :title="obrType ? `Редактирование типа #${obrType.id}` : 'Редактирование типа образца'"
    description="Обновите название типа образца."
    :ui="{ content: 'sm:max-w-2xl', body: 'p-0' }"
  >
    <template #body>
      <div v-if="obrType" class="space-y-6 p-6">
        <div class="flex items-start justify-between gap-4">
          <div class="flex items-start gap-4">
            <div class="flex size-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
              <UIcon name="i-lucide-pencil-ruler" class="size-7" />
            </div>
            <div>
              <h3 class="text-xl font-semibold text-highlighted">{{ obrType.name }}</h3>
              <p class="mt-1 text-sm text-muted">Карточка типа образца #{{ obrType.id }}</p>
            </div>
          </div>

          <UBadge color="neutral" variant="soft">ID {{ obrType.id }}</UBadge>
        </div>

        <UForm :schema="schema" :state="state" class="space-y-6" @submit="onSubmit">
          <div class="rounded-3xl border border-default bg-default/40 p-5">
            <UFormField label="Название" name="name" required>
              <UInput v-model="state.name" class="w-full" />
            </UFormField>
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
