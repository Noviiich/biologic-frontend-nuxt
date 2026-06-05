<script setup lang="ts">
import { endOfDay, startOfDay } from 'date-fns'
import type { ApiListResponse } from '~/types/api'
import type { Naprs, Obrs, Period, Protocols, Range, Results, Users } from '~/types'

const props = defineProps<{
  period: Period
  range: Range
}>()

type HomeStatCard = {
  title: string
  icon: string
  to: string
  value: number
  previous: number
  total: number
  change: number
}

type HomeStatsSource = {
  naprs: Naprs[]
  obrs: Obrs[]
  protocols: Protocols[]
  results: Results[]
  users: Users[]
}

const api = useApiClient()
const { user } = useAuth()
const { parseRuDateTime } = useRuDateTimeParser()
const { parseApiDate } = useApiDateParser()

const isAdmin = computed(() => user.value?.role?.name === 'администратор')

const fullListParams = {
  per_page: 5000
}

async function getListData<T>(loader: Promise<ApiListResponse<T>>): Promise<T[]> {
  try {
    const response = await loader
    return response.data ?? []
  } catch {
    return []
  }
}

const { data: source } = await useAsyncData<HomeStatsSource>(
  'home-stats-source',
  async () => {
    const [naprs, obrs, protocols, results, users] = await Promise.all([
      getListData(api.naprs.getAll(fullListParams)),
      getListData(api.obrs.getAll(fullListParams)),
      getListData(api.protocols.getAll()),
      getListData(api.results.getAll(fullListParams)),
      isAdmin.value ? getListData(api.users.getAll()) : Promise.resolve<Users[]>([])
    ])

    return {
      naprs,
      obrs,
      protocols,
      results,
      users
    }
  },
  {
    watch: [isAdmin],
    default: () => ({
      naprs: [],
      obrs: [],
      protocols: [],
      results: [],
      users: []
    })
  }
)

const normalizedRange = computed<Range>(() => ({
  start: startOfDay(props.range.start),
  end: endOfDay(props.range.end)
}))

const previousRange = computed<Range>(() => {
  const durationMs = normalizedRange.value.end.getTime() - normalizedRange.value.start.getTime() + 1

  return {
    start: new Date(normalizedRange.value.start.getTime() - durationMs),
    end: new Date(normalizedRange.value.start.getTime() - 1)
  }
})

const formatNumber = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format

function isDateInRange(date: Date | null, range: Range): boolean {
  return Boolean(date && date >= range.start && date <= range.end)
}

function countItemsByRange<T>(items: T[], getDate: (item: T) => Date | null, range: Range): number {
  return items.reduce((total, item) => total + (isDateInRange(getDate(item), range) ? 1 : 0), 0)
}

function createStat<T>(
  config: {
    title: string
    icon: string
    to: string
    items: T[]
    getDate: (item: T) => Date | null
  }
): HomeStatCard {
  const current = countItemsByRange(config.items, config.getDate, normalizedRange.value)
  const previous = countItemsByRange(config.items, config.getDate, previousRange.value)

  return {
    title: config.title,
    icon: config.icon,
    to: config.to,
    value: current,
    previous,
    total: config.items.length,
    change: current - previous
  }
}

const stats = computed<HomeStatCard[]>(() => {
  const cards: HomeStatCard[] = []

  if (isAdmin.value) {
    cards.push(createStat({
      title: 'Пользователи',
      icon: 'i-lucide-users-round',
      to: '/users',
      items: source.value.users,
      getDate: (item) => parseApiDate(item.created_at)
    }))
  }

  cards.push(
    createStat({
      title: 'Направления',
      icon: 'i-lucide-compass',
      to: '/naprs',
      items: source.value.naprs,
      getDate: (item) => parseRuDateTime(item.time_in)
    }),
    createStat({
      title: 'Образцы',
      icon: 'i-lucide-box',
      to: '/obrs',
      items: source.value.obrs,
      getDate: (item) => parseRuDateTime(item.time_in)
    }),
    createStat({
      title: 'Протоколы',
      icon: 'i-lucide-file-text',
      to: '/protocols',
      items: source.value.protocols,
      getDate: (item) => parseRuDateTime(item.created)
    }),
    createStat({
      title: 'Результаты',
      icon: 'i-lucide-activity',
      to: '/results',
      items: source.value.results,
      getDate: (item) => parseRuDateTime(item.time_in)
    })
  )

  return cards
})

const gridClass = computed(() => stats.value.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4')

function formatChange(value: number): string {
  if (value > 0) {
    return `+${formatNumber(value)}`
  }

  return formatNumber(value)
}

function getChangeColor(value: number): 'success' | 'error' | 'neutral' {
  if (value > 0) {
    return 'success'
  }

  if (value < 0) {
    return 'error'
  }

  return 'neutral'
}
</script>

<template>
  <UPageGrid :class="[gridClass, 'gap-4 sm:gap-6 lg:gap-px']">
    <UPageCard
      v-for="stat in stats"
      :key="stat.title"
      :icon="stat.icon"
      :title="stat.title"
      :to="stat.to"
      variant="subtle"
      :ui="{
        container: 'gap-y-1.5',
        wrapper: 'items-start',
        leading: 'p-2.5 rounded-full bg-primary/10 ring ring-inset ring-primary/25 flex-col',
        title: 'font-normal text-muted text-xs uppercase'
      }"
      class="lg:rounded-none first:rounded-l-lg last:rounded-r-lg hover:z-1"
    >
      <div class="flex items-center gap-2">
        <span class="text-2xl font-semibold text-highlighted">
          {{ formatNumber(stat.value) }}
        </span>

        <UBadge
          :color="getChangeColor(stat.change)"
          variant="subtle"
          class="text-xs"
        >
          {{ formatChange(stat.change) }}
        </UBadge>
      </div>

      <p class="text-xs text-muted">
        За выбранный период
      </p>

      <p class="text-xs text-muted">
        Предыдущий: {{ formatNumber(stat.previous) }} · Всего: {{ formatNumber(stat.total) }}
      </p>
    </UPageCard>
  </UPageGrid>
</template>
