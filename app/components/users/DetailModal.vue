<script setup lang="ts">
import type { Users } from '~/types'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  user: Users | null
}>()

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Да' : 'Нет'
  return String(value)
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="user ? (user.full_name || user.username) : 'Детали пользователя'"
    :description="user?.user_type_name || 'Подробная информация о пользователе'"
    :ui="{ content: 'sm:max-w-4xl overflow-hidden', header: 'border-b border-default', body: 'p-0', footer: 'border-t border-default' }"
  >
    <template #body>
      <div v-if="user" class="relative overflow-hidden">
        <div class="absolute inset-x-0 top-0 h-32 bg-gradient-to-r from-primary-500/15 via-primary-400/10 to-transparent" />
        <div class="relative space-y-6 p-6">
          <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div class="flex items-start gap-4">
              <div class="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
                <UIcon name="i-lucide-user-round-search" class="size-7" />
              </div>
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-xl font-semibold text-highlighted">{{ user.full_name || user.username }}</h3>
                  <UBadge color="primary" variant="soft" class="rounded-full">
                    {{ user.user_type_name || `Тип #${user.user_type_id}` }}
                  </UBadge>
                </div>
                <p class="mt-1 text-sm text-muted">{{ user.username }} · {{ user.email || 'Email не указан' }}</p>
              </div>
            </div>

            <UBadge color="neutral" variant="soft">
              ID {{ user.id }}
            </UBadge>
          </div>

          <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">Логин</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ user.username }}</p>
            </div>
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">Код оператора</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ formatValue(user.user_cod) }}</p>
            </div>
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">Подразделение</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ formatValue(user.podr_name) }}</p>
            </div>
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">Email</p>
              <p class="mt-2 text-base font-semibold text-highlighted">{{ formatValue(user.email) }}</p>
            </div>
          </div>

          <div class="grid gap-6 xl:grid-cols-[1fr_1fr]">
            <div class="rounded-3xl border border-default bg-default/40 p-5">
              <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                <UIcon name="i-lucide-badge-info" class="size-5 text-primary-500" />
                Профиль
              </h4>
              <div class="grid gap-4">
                <div>
                  <p class="text-sm text-muted">Тип оператора</p>
                  <p class="mt-1 font-medium text-highlighted">{{ formatValue(user.user_type_name) }}</p>
                </div>
                <div>
                  <p class="text-sm text-muted">Права</p>
                  <p class="mt-1 whitespace-pre-line font-medium text-highlighted">{{ formatValue(user.user_type_rights) }}</p>
                </div>
                <div>
                  <p class="text-sm text-muted">ФИО</p>
                  <p class="mt-1 font-medium text-highlighted">{{ formatValue(user.full_name) }}</p>
                </div>
                <div>
                  <p class="text-sm text-muted">Создан</p>
                  <p class="mt-1 font-medium text-highlighted">{{ formatValue(user.created_at) }}</p>
                </div>
                <div>
                  <p class="text-sm text-muted">Обновлён</p>
                  <p class="mt-1 font-medium text-highlighted">{{ formatValue(user.updated_at) }}</p>
                </div>
              </div>
            </div>

            <div class="rounded-3xl border border-default bg-default/40 p-5">
              <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                <UIcon name="i-lucide-shield-check" class="size-5 text-primary-500" />
                Роли и доступы
              </h4>
              <div class="space-y-3">
                <div class="flex items-center justify-between rounded-2xl bg-default px-4 py-3 ring-1 ring-default">
                  <span class="text-sm text-muted">Регистратор</span>
                  <UBadge :color="user.reg ? 'success' : 'neutral'" variant="soft">{{ user.reg ? 'Да' : 'Нет' }}</UBadge>
                </div>
                <div class="flex items-center justify-between rounded-2xl bg-default px-4 py-3 ring-1 ring-default">
                  <span class="text-sm text-muted">Руководитель центра</span>
                  <UBadge :color="user.center ? 'success' : 'neutral'" variant="soft">{{ user.center ? 'Да' : 'Нет' }}</UBadge>
                </div>
                <div class="flex items-center justify-between rounded-2xl bg-default px-4 py-3 ring-1 ring-default">
                  <span class="text-sm text-muted">Руководитель лаборатории</span>
                  <UBadge :color="user.lab ? 'success' : 'neutral'" variant="soft">{{ user.lab ? 'Да' : 'Нет' }}</UBadge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div class="mb-4 flex size-16 items-center justify-center rounded-2xl bg-default text-muted ring-1 ring-default">
          <UIcon name="i-lucide-search-x" class="size-8" />
        </div>
        <h3 class="text-lg font-semibold text-highlighted">Пользователь не выбран</h3>
        <p class="mt-1 max-w-sm text-sm text-muted">Выберите пользователя в таблице, чтобы открыть его карточку.</p>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full justify-end">
        <UButton label="Закрыть" color="neutral" variant="subtle" icon="i-lucide-x" @click="open = false" />
      </div>
    </template>
  </UModal>
</template>
