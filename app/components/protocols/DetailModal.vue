<script setup lang="ts">
import type { Obrs, Protocols, Zakls } from '~/types'
import type { ApiListResponse } from '~/types/api'
import type { CreateProtocolReportParams } from '~/utils/reports/createProtocolReport'
import { downloadProtocolReport } from '~/utils/reports/createProtocolReport'

type ProtocolApiResponse = Protocols & {
  zakl_name?: string | null
  protocol_type_name?: string | null
  obrs?: Obrs[]
}

type ProtocolDetail = Protocols & {
  zakl_name?: string | null
  protocol_type_name?: string | null
  obrs: Obrs[]
}

type ProtocolViewModel = Protocols & {
  zakl_name?: string | null
  protocol_type_name?: string | null
  obrs: Obrs[]
}

const props = defineProps<{
  protocol: Protocols | null
}>()

const open = defineModel<boolean>('open', { default: false })

const api = useApiClient()
const toast = useToast()

const protocolDetail = ref<ProtocolDetail | null>(null)
const detailLoading = ref(false)
const exportLoading = ref(false)
const detailError = ref<string | null>(null)

const { data: zaklsResponse } = await useAsyncData<ApiListResponse<Zakls>>(
  'zakls',
  async () => api.zakls.getAll(),
)

const zaklsMap = computed<CreateProtocolReportParams['zakls']>(() => {
  return Object.fromEntries(
    (zaklsResponse.value?.data ?? []).map((zakl) => [zakl.id, zakl]),
  ) as CreateProtocolReportParams['zakls']
})

const protocolView = computed<ProtocolViewModel | null>(() => {
  if (!props.protocol) {
    return null
  }

  return {
    ...props.protocol,
    ...(protocolDetail.value ?? {}),
    obrs: protocolDetail.value?.obrs ?? [],
  }
})

const protocolObrs = computed(() => protocolView.value?.obrs ?? [])

const statusMeta = computed(() => {
  if (!props.protocol) {
    return {
      label: 'Нет данных',
      color: 'neutral' as const,
      icon: 'i-lucide-circle-help',
    }
  }

  if (props.protocol.deleted) {
    return {
      label: 'Удалён',
      color: 'error' as const,
      icon: 'i-lucide-trash-2',
    }
  }

  if (props.protocol.simple_status) {
    return {
      label: 'Активен',
      color: 'success' as const,
      icon: 'i-lucide-check-circle-2',
    }
  }

  return {
    label: 'Черновик',
    color: 'warning' as const,
    icon: 'i-lucide-clock-3',
  }
})

const zaklName = computed(() => {
  const protocol = protocolView.value

  if (!protocol) return '—'

  return protocol.zakl_name ?? zaklsMap.value[protocol.zakl_id]?.name ?? '—'
})

const zaklText = computed(() => {
  const protocol = protocolView.value

  if (!protocol) return '—'

  return zaklsMap.value[protocol.zakl_id]?.text ?? '—'
})

const mainFileUrl = computed(() => {
  if (!protocolView.value?.file_name) return null

  return `/uploads/protocols/${protocolView.value.file_name}`
})

const vypFileUrl = computed(() => {
  if (!protocolView.value?.file_vyp_name) return null

  return `/uploads/protocols/${protocolView.value.file_vyp_name}`
})

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Да' : 'Нет'

  return String(value)
}

function formatDate(value: string | null | undefined): string {
  if (!value) return '—'

  return value
}

async function loadProtocolDetail(force = false): Promise<ProtocolDetail | null> {
  const protocolId = props.protocol?.id

  if (!protocolId) {
    protocolDetail.value = null
    return null
  }

  if (!force && protocolDetail.value?.id === protocolId) {
    return protocolDetail.value
  }

  detailLoading.value = true
  detailError.value = null

  try {
    const response = await api.protocols.getById(protocolId)
    const data = response.data as ProtocolApiResponse
    console.log('Loaded protocol detail:', response)

    protocolDetail.value = {
      ...data,
      obrs: data.obrs ?? [],
    }

    return protocolDetail.value
  } catch (error) {
    protocolDetail.value = null
    detailError.value = 'Не удалось загрузить данные протокола.'
    const description =
      error instanceof Error ? error.message : 'Неизвестная ошибка при загрузке данных протокола.'

    toast.add({
      title: 'Ошибка',
      description: description,
      color: 'error',
    })

    return null
  } finally {
    detailLoading.value = false
  }
}

async function handleDownloadProtocol(): Promise<void> {
  if (!props.protocol) return

  exportLoading.value = true

  try {
    const detail = await loadProtocolDetail()

    if (!detail) {
      return
    }

    const protocol = protocolView.value

    if (!protocol) {
      return
    }

    await downloadProtocolReport(`Протокол_${protocol.id}`, {
      item: {
        id: protocol.id,
        modified: protocol.modified ?? '',
        zakl_id: protocol.zakl_id,
      },
      zakls: zaklsMap.value,
      selectedObrs: detail.obrs.map((obr) => ({
        name: obr.name,
        napr_id: obr.napr_id,
      })),
    })
  } catch (error) {
    toast.add({
      title: 'Ошибка',
      description: 'Не удалось скачать протокол',
      color: 'error',
    })
  } finally {
    exportLoading.value = false
  }
}

watch(
  () => props.protocol?.id,
  (protocolId, previousProtocolId) => {
    if (protocolId !== previousProtocolId) {
      protocolDetail.value = null
      detailError.value = null
    }
  },
)

watch(
  [open, () => props.protocol?.id],
  async ([isOpen, protocolId]) => {
    if (!protocolId || !isOpen) {
      return
    }

    await loadProtocolDetail(true)
  },
  { immediate: true },
)
</script>

<template>
  <UModal
    v-model:open="open"
    :title="protocolView ? `Протокол №${protocolView.id}` : 'Просмотр протокола'"
    :description="detailLoading ? 'Загрузка данных из backend...' : 'Детальная информация и связанные образцы'"
    :ui="{
      content: 'sm:max-w-4xl overflow-hidden',
      header: 'border-b border-gray-200 dark:border-gray-800',
      body: 'p-0',
      footer: 'border-t border-gray-200 dark:border-gray-800'
    }"
  >
    <template #body>
      <div v-if="protocolView" class="relative overflow-hidden">
        <div class="absolute inset-x-0 top-0 h-32 bg-gradient-to-r from-primary-500/15 via-primary-400/10 to-transparent" />

        <div class="relative space-y-6 p-6">
          <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div class="flex items-start gap-4">
              <div class="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/20">
                <UIcon name="i-lucide-file-text" class="size-7" />
              </div>

              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-xl font-semibold text-gray-950 dark:text-white">
                    Протокол №{{ protocolView.id }}
                  </h3>

                  <UBadge
                    :label="statusMeta.label"
                    :color="statusMeta.color"
                    variant="soft"
                    :icon="statusMeta.icon"
                    class="rounded-full"
                  />
                </div>

                <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Год: {{ protocolView.year }} · № за год: {{ protocolView.id_year }}
                </p>
              </div>
            </div>

            <div class="rounded-2xl bg-gray-50 px-4 py-3 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-800">
              <p class="text-xs text-gray-500 dark:text-gray-400">
                Связанных образцов
              </p>
              <p class="text-2xl font-semibold text-gray-950 dark:text-white">
                {{ protocolObrs.length }}
              </p>
            </div>
          </div>

          <div
            v-if="detailError"
            class="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200"
          >
            {{ detailError }}
          </div>

          <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div class="rounded-2xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-950 dark:ring-gray-800">
              <p class="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Тип протокола
              </p>
              <p class="mt-2 text-base font-semibold text-gray-950 dark:text-white">
                {{ protocolView.protocol_type_name ?? protocolView.protocol_type_id }}
              </p>
            </div>

            <div class="rounded-2xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-950 dark:ring-gray-800">
              <p class="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Заключение
              </p>
              <p class="mt-2 text-base font-semibold text-gray-950 dark:text-white">
                {{ zaklName }}
              </p>
            </div>

            <div class="rounded-2xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-950 dark:ring-gray-800">
              <p class="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Номер экспертизы
              </p>
              <p class="mt-2 text-base font-semibold text-gray-950 dark:text-white">
                {{ formatValue(protocolView.ex_num) }}
              </p>
            </div>

            <div class="rounded-2xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-950 dark:ring-gray-800">
              <p class="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Пользователь
              </p>
              <p class="mt-2 text-base font-semibold text-gray-950 dark:text-white">
                {{ formatValue(protocolView.user_id) }}
              </p>
            </div>
          </div>

          <div class="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
            <div class="rounded-3xl bg-white p-5 ring-1 ring-gray-200 dark:bg-gray-950 dark:ring-gray-800">
              <h4 class="mb-4 flex items-center gap-2 font-semibold text-gray-950 dark:text-white">
                <UIcon name="i-lucide-flask-conical" class="size-5 text-primary-500" />
                Образцы из backend
              </h4>

              <div v-if="detailLoading" class="rounded-2xl border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
                Загружаем связанные образцы...
              </div>

              <div v-else-if="protocolObrs.length" class="space-y-3">
                <div
                  v-for="obr in protocolObrs"
                  :key="obr.id"
                  class="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/60"
                >
                  <div class="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <p class="text-sm text-gray-500 dark:text-gray-400">
                        Образец №{{ obr.id }}
                      </p>
                      <p class="text-base font-semibold text-gray-950 dark:text-white">
                        {{ obr.name }}
                      </p>
                      <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Направление: {{ obr.napr_id }} · Тип: {{ obr.obr_type_name ?? obr.obr_type_id }}
                      </p>
                    </div>

                    <UBadge
                      :color="obr.simple_status ? 'success' : 'warning'"
                      variant="soft"
                      class="self-start rounded-full"
                    >
                      {{ obr.simple_status ? 'Завершён' : 'В работе' }}
                    </UBadge>
                  </div>

                  <div class="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <div>
                      <p class="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Поступил
                      </p>
                      <p class="mt-1 text-sm font-medium text-gray-950 dark:text-white">
                        {{ formatDate(obr.time_in) }}
                      </p>
                    </div>

                    <div>
                      <p class="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Выпущен
                      </p>
                      <p class="mt-1 text-sm font-medium text-gray-950 dark:text-white">
                        {{ formatDate(obr.time_out) }}
                      </p>
                    </div>

                    <div>
                      <p class="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Цель
                      </p>
                      <p class="mt-1 text-sm font-medium text-gray-950 dark:text-white">
                        {{ formatValue(obr.target) }}
                      </p>
                    </div>

                    <div>
                      <p class="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Срочно
                      </p>
                      <p class="mt-1 text-sm font-medium text-gray-950 dark:text-white">
                        {{ formatValue(obr.urgent) }}
                      </p>
                    </div>
                  </div>

                  <div v-if="obr.comment" class="mt-4 rounded-xl bg-white px-3 py-2 text-sm text-gray-700 ring-1 ring-gray-200 dark:bg-gray-950 dark:text-gray-200 dark:ring-gray-800">
                    {{ obr.comment }}
                  </div>
                </div>
              </div>

              <div
                v-else
                class="rounded-2xl border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400"
              >
                У этого протокола пока нет связанных образцов.
              </div>
            </div>

            <div class="space-y-4">
              <div class="rounded-3xl bg-gray-50 p-5 ring-1 ring-gray-200 dark:bg-gray-900/60 dark:ring-gray-800">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-gray-950 dark:text-white">
                  <UIcon name="i-lucide-paperclip" class="size-5 text-primary-500" />
                  Файлы
                </h4>

                <div class="space-y-3">
                  <div class="rounded-2xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-950 dark:ring-gray-800">
                    <p class="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Основной файл
                    </p>
                    <p class="mt-2 break-all text-sm font-medium text-gray-950 dark:text-white">
                      {{ formatValue(protocolView.file_name) }}
                    </p>

                    <UButton
                      v-if="mainFileUrl"
                      :to="mainFileUrl"
                      target="_blank"
                      label="Открыть файл"
                      icon="i-lucide-external-link"
                      color="neutral"
                      variant="outline"
                      block
                      class="mt-3"
                    />
                  </div>

                  <div class="rounded-2xl bg-white p-4 ring-1 ring-gray-200 dark:bg-gray-950 dark:ring-gray-800">
                    <p class="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Выписка
                    </p>
                    <p class="mt-2 break-all text-sm font-medium text-gray-950 dark:text-white">
                      {{ formatValue(protocolView.file_vyp_name) }}
                    </p>

                    <UButton
                      v-if="vypFileUrl"
                      :to="vypFileUrl"
                      target="_blank"
                      label="Открыть выписку"
                      icon="i-lucide-external-link"
                      color="neutral"
                      variant="outline"
                      block
                      class="mt-3"
                    />
                  </div>
                </div>
              </div>

              <div class="rounded-3xl bg-white p-5 ring-1 ring-gray-200 dark:bg-gray-950 dark:ring-gray-800">
                <h4 class="mb-4 flex items-center gap-2 font-semibold text-gray-950 dark:text-white">
                  <UIcon name="i-lucide-info" class="size-5 text-primary-500" />
                  Служебная информация
                </h4>

                <dl class="grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt class="text-sm text-gray-500 dark:text-gray-400">
                      Создан
                    </dt>
                    <dd class="mt-1 font-medium text-gray-950 dark:text-white">
                      {{ formatDate(protocolView.created) }}
                    </dd>
                  </div>

                  <div>
                    <dt class="text-sm text-gray-500 dark:text-gray-400">
                      Изменён
                    </dt>
                    <dd class="mt-1 font-medium text-gray-950 dark:text-white">
                      {{ formatDate(protocolView.modified) }}
                    </dd>
                  </div>

                  <div>
                    <dt class="text-sm text-gray-500 dark:text-gray-400">
                      ID заключения
                    </dt>
                    <dd class="mt-1 font-medium text-gray-950 dark:text-white">
                      {{ protocolView.zakl_id }}
                    </dd>
                  </div>

                  <div>
                    <dt class="text-sm text-gray-500 dark:text-gray-400">
                      ID типа протокола
                    </dt>
                    <dd class="mt-1 font-medium text-gray-950 dark:text-white">
                      {{ protocolView.protocol_type_id }}
                    </dd>
                  </div>
                </dl>

                <div class="mt-4 rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-800">
                  <p class="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Текст заключения
                  </p>
                  <p class="mt-2 whitespace-pre-line text-sm text-gray-700 dark:text-gray-200">
                    {{ zaklText }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div class="mb-4 flex size-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-gray-900">
          <UIcon name="i-lucide-search-x" class="size-8" />
        </div>

        <h3 class="text-lg font-semibold text-gray-950 dark:text-white">
          Протокол не выбран
        </h3>

        <p class="mt-1 max-w-sm text-sm text-gray-500 dark:text-gray-400">
          Выберите протокол в таблице, чтобы открыть детальный просмотр.
        </p>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        <UButton
          label="Закрыть"
          color="neutral"
          variant="subtle"
          icon="i-lucide-x"
          @click="open = false"
        />

        <div class="flex gap-2">
          <UButton
            label="Скачать протокол"
            icon="i-lucide-download"
            color="primary"
            variant="solid"
            :loading="exportLoading"
            :disabled="!protocolView"
            @click="handleDownloadProtocol"
          />

          <UButton
            label="Обновить данные"
            color="neutral"
            variant="outline"
            icon="i-lucide-refresh-cw"
            :loading="detailLoading"
            :disabled="!protocolView"
            @click="loadProtocolDetail(true)"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>
