<script setup lang="ts">
import type { Naprs, Obrs } from '~/types'
import { downloadStickers } from '~/utils/reports/downloadStickers'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  obr: Obrs | null
}>()

const stickerLoading = ref(false)
const api = useApiClient()
const toast = useToast()
const { getMonthName } = useMonthName()

const statusMetaMap = {
  1: { label: 'Соответствует', color: 'success' as const, icon: 'i-lucide-badge-check' },
  2: { label: 'Не соответствует', color: 'error' as const, icon: 'i-lucide-badge-alert' },
  3: { label: 'В процессе', color: 'warning' as const, icon: 'i-lucide-loader-circle' }
}

const statusMeta = computed(() => {
  if (!props.obr) {
    return {
      label: 'Нет данных',
      color: 'neutral' as const,
      icon: 'i-lucide-circle-help'
    }
  }

  return statusMetaMap[props.obr.status_id as keyof typeof statusMetaMap] ?? {
    label: `Статус #${props.obr.status_id}`,
    color: 'neutral' as const,
    icon: 'i-lucide-info'
  }
})

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Да' : 'Нет'

  return String(value)
}

async function createStickers() {
  if (!props.obr) return

  stickerLoading.value = true

  try {
    const dataSticker = [
      [
        'ОБРАЗЕЦ №',
        'Наименование',
        'Объект',
        'Время поступления',
        'Врач',
        'Время выпуска',
      ],
    ]

    const napr = await api.naprs.getById(props.obr.napr_id)
    const naprData = napr.data as Naprs

    dataSticker.push([
      String(props.obr.id),
      props.obr.name ?? '—',
      naprData.resobject_name ?? '—',
      props.obr.time_in ?? '—',
      naprData.sandoctor_name ?? '—',
      props.obr.time_out ?? '—',
    ])

    downloadStickers(
      `Наклейки_образец_${props.obr.year}_${props.obr.month}_${props.obr.id}`,
      dataSticker,
    )
  } catch (error) {
    toast.add({
      title: 'Ошибка',
      description: 'Не удалось подготовить наклейки для образца.',
      color: 'error'
    })
  } finally {
    stickerLoading.value = false
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="obr ? `Образец #${obr.id}` : 'Детали образца'"
    :description="obr?.alt_name || 'Подробная информация по выбранному образцу'"
    :ui="{
      content: 'sm:max-w-5xl overflow-hidden',
      header: 'border-b border-default',
      body: 'p-0',
      footer: 'border-t border-default'
    }"
  >
    <template #body>
      <div v-if="obr" class="relative overflow-hidden">
        <div class="absolute inset-x-0 top-0 h-32 bg-gradient-to-r from-primary-500/15 via-primary-400/10 to-transparent" />

        <div class="relative space-y-6 p-6">
          <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div class="flex items-start gap-4">
              <div class="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
                <UIcon name="i-lucide-flask-conical" class="size-7" />
              </div>

              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-xl font-semibold text-highlighted">
                    {{ obr.name }}
                  </h3>

                  <UBadge
                    :label="statusMeta.label"
                    :color="statusMeta.color"
                    :icon="statusMeta.icon"
                    variant="soft"
                    class="rounded-full"
                  />
                </div>

                <p class="mt-1 text-sm text-muted">
                  {{ obr.alt_name }} · Направление #{{ obr.napr_id }}
                </p>
              </div>
            </div>

            <div class="flex flex-wrap gap-2">
              <UBadge :color="obr.urgent ? 'error' : 'neutral'" variant="soft">
                {{ obr.urgent ? 'Срочный образец' : 'Обычный образец' }}
              </UBadge>
              <UBadge :color="obr.simple_status ? 'success' : 'warning'" variant="soft">
                {{ obr.simple_status ? 'Завершён' : 'В работе' }}
              </UBadge>
            </div>
          </div>

          <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">
                ID
              </p>
              <p class="mt-2 text-base font-semibold text-highlighted">
                {{ obr.id }}
              </p>
            </div>

            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">
                Месяц
              </p>
              <p class="mt-2 text-base font-semibold text-highlighted">
                {{ getMonthName(obr.month) }}
              </p>
            </div>

            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">
                Год
              </p>
              <p class="mt-2 text-base font-semibold text-highlighted">
                {{ obr.year }}
              </p>
            </div>

            <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">
                Тип образца
              </p>
              <p class="mt-2 text-base font-semibold text-highlighted">
                {{ formatValue(obr.obr_type_name) }}
              </p>
            </div>
          </div>

          <div class="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-file-text" class="size-5 text-primary-500" />
                  Основные параметры
                </h4>

                <div class="grid gap-4 md:grid-cols-2">
                  <div>
                    <p class="text-sm text-muted">Наименование</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(obr.name) }}</p>
                  </div>

                  <div>
                    <p class="text-sm text-muted">Альтернативное имя</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(obr.alt_name) }}</p>
                  </div>

                  <div>
                    <p class="text-sm text-muted">Масса</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(obr.mass) }}</p>
                  </div>

                  <div>
                    <p class="text-sm text-muted">Цель исследования</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(obr.target) }}</p>
                  </div>

                  <div>
                    <p class="text-sm text-muted">Секция</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(obr.section) }}</p>
                  </div>

                  <div>
                    <p class="text-sm text-muted">Поставка</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(obr.postavka) }}</p>
                  </div>

                  <div>
                    <p class="text-sm text-muted">Поставщик</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(obr.postavshik) }}</p>
                  </div>

                  <div>
                    <p class="text-sm text-muted">Протокол</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(obr.protocol_id) }}</p>
                  </div>
                </div>
              </div>

              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-message-square-text" class="size-5 text-primary-500" />
                  Комментарий
                </h4>

                <div class="rounded-2xl bg-default px-4 py-3 ring-1 ring-default">
                  <p class="whitespace-pre-line text-sm text-toned">
                    {{ formatValue(obr.comment) }}
                  </p>
                </div>
              </div>
            </div>

            <div class="space-y-6">
              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-clock-3" class="size-5 text-primary-500" />
                  Временные данные
                </h4>

                <div class="grid gap-4">
                  <div>
                    <p class="text-sm text-muted">Время приёма</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(obr.time_in) }}</p>
                  </div>

                  <div>
                    <p class="text-sm text-muted">Время выпуска</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(obr.time_out) }}</p>
                  </div>
                </div>
              </div>

              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
                  <UIcon name="i-lucide-binary" class="size-5 text-primary-500" />
                  Служебные поля
                </h4>

                <div class="grid gap-4">
                  <div>
                    <p class="text-sm text-muted">ID направления</p>
                    <p class="mt-1 font-medium text-highlighted">{{ obr.napr_id }}</p>
                  </div>

                  <div>
                    <p class="text-sm text-muted">ID типа образца</p>
                    <p class="mt-1 font-medium text-highlighted">{{ obr.obr_type_id }}</p>
                  </div>

                  <div>
                    <p class="text-sm text-muted">Статус ID</p>
                    <p class="mt-1 font-medium text-highlighted">{{ obr.status_id }}</p>
                  </div>

                  <div>
                    <p class="text-sm text-muted">ID пользователя</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(obr.user_id) }}</p>
                  </div>

                  <div>
                    <p class="text-sm text-muted">Код номенклатуры</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(obr.nomencl_cod) }}</p>
                  </div>

                  <div>
                    <p class="text-sm text-muted">Код партии</p>
                    <p class="mt-1 font-medium text-highlighted">{{ formatValue(obr.part_cod) }}</p>
                  </div>
                </div>
              </div>

              <div class="rounded-3xl border border-default bg-default/40 p-5">
                <UButton
                  label="Скачать наклейки"
                  color="primary"
                  variant="solid"
                  icon="i-lucide-download"
                  block
                  :loading="stickerLoading"
                  @click="createStickers"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div class="mb-4 flex size-16 items-center justify-center rounded-2xl bg-default text-muted ring-1 ring-default">
          <UIcon name="i-lucide-search-x" class="size-8" />
        </div>

        <h3 class="text-lg font-semibold text-highlighted">
          Образец не выбран
        </h3>

        <p class="mt-1 max-w-sm text-sm text-muted">
          Выберите образец в таблице, чтобы открыть его подробную карточку.
        </p>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full justify-end">
        <UButton
          label="Закрыть"
          color="neutral"
          variant="subtle"
          icon="i-lucide-x"
          @click="open = false"
        />
      </div>
    </template>
  </UModal>
</template>
