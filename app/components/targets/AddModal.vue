<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { Targets } from '~/types'

const open = ref(false)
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

function resetState() {
  state.name = ''
  state.comment = ''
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

  return apiError?.message || apiError?.statusMessage || 'Не удалось создать цель исследования.'
}

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true

  try {
    const payload: Partial<Targets> = {
      name: event.data.name.trim(),
      comment: toOptionalString(event.data.comment || ''),
      deleted: false
    }

    await api.targets.create(payload)
    await refreshNuxtData('targets')

    toast.add({
      title: 'Цель создана',
      description: 'Новая цель исследования успешно добавлена.',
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
    title="Новая цель"
    description="Добавьте цель исследования с описанием или пояснением."
    :ui="{ content: 'sm:max-w-3xl', body: 'p-0' }"
  >
    <UButton label="Новая цель" icon="i-lucide-plus" color="primary" variant="solid" />

    <template #body>
      <div class="space-y-6 p-6">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div class="flex items-start gap-4">
            <div class="flex size-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
              <UIcon name="i-lucide-target" class="size-7" />
            </div>
            <div>
              <h3 class="text-xl font-semibold text-highlighted">Создание цели</h3>
              <p class="mt-1 text-sm text-muted">Заполните название цели и при необходимости добавьте комментарий для коллег.</p>
            </div>
          </div>

          <UBadge color="primary" variant="soft">
            Справочник целей
          </UBadge>
        </div>

        <UForm :schema="schema" :state="state" class="space-y-6" @submit="onSubmit">
          <div class="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-file-text" class="size-5 text-primary-500" />
                  Основные данные
                </h4>

                <div class="grid gap-4">
                  <UFormField label="Название цели" name="name" required>
                    <UInput v-model="state.name" placeholder="Например, Производственный контроль" class="w-full" />
                  </UFormField>

                  <UFormField label="Комментарий" name="comment">
                    <UTextarea
                      v-model="state.comment"
                      :rows="6"
                      autoresize
                      placeholder="Уточнения по использованию цели исследования"
                      class="w-full"
                    />
                  </UFormField>
                </div>
              </div>
            </div>

            <div class="space-y-6">
              <div class="rounded-3xl border border-dashed border-primary-500/30 bg-primary-500/5 p-5">
                <div class="flex items-start gap-3">
                  <UIcon name="i-lucide-info" class="mt-0.5 size-5 text-primary-500" />
                  <div>
                    <p class="font-medium text-highlighted">Подсказка</p>
                    <p class="mt-1 text-sm text-muted">
                      Комментарий поможет быстрее понять, в каких случаях цель выбирается для образца.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-3 border-t border-default pt-4">
            <UButton label="Отмена" color="neutral" variant="subtle" @click="open = false" />
            <UButton type="submit" label="Создать цель" icon="i-lucide-save" :loading="loading" />
          </div>
        </UForm>
      </div>
    </template>
  </UModal>
</template>
