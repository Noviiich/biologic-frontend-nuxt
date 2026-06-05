<script setup lang="ts">
import { eachDayOfInterval, eachMonthOfInterval, eachWeekOfInterval, endOfDay, format, isWithinInterval, startOfDay, startOfMonth, startOfWeek } from 'date-fns'
import { VisXYContainer, VisLine, VisAxis, VisArea, VisCrosshair, VisTooltip } from '@unovis/vue'
import type { Obrs, Period, Range, Users } from '~/types'

const chartWrapperRef = useTemplateRef<HTMLElement | null>('chartWrapperRef')
const { parseApiDate } = useApiDateParser()
const { parseRuDateTime } = useRuDateTimeParser()

const props = defineProps<{
  mode: 'users' | 'obrs'
  period: Period
  range: Range
  sourceItems: Array<Users | Obrs>
}>()

type DataRecord = {
  date: Date
  amount: number
}

const { width } = useElementSize(chartWrapperRef)

const chartWidth = computed(() => width.value > 0 ? width.value : 800)

const normalizePeriodDate = (date: Date): Date => {
  return ({
    daily: startOfDay(date),
    weekly: startOfWeek(date, { weekStartsOn: 1 }),
    monthly: startOfMonth(date)
  })[props.period]
}

const getDatesByPeriod = (range: Range): Date[] => {
  if (props.period === 'daily') {
    return eachDayOfInterval(range)
  }

  if (props.period === 'weekly') {
    return eachWeekOfInterval(range, { weekStartsOn: 1 })
  }

  return eachMonthOfInterval(range)
}

const normalizedRange = computed<Range>(() => ({
  start: startOfDay(props.range.start),
  end: endOfDay(props.range.end)
}))

const parseItemDate = (item: Users | Obrs): Date | null => {
  if (props.mode === 'users') {
    const rawDate = (item as Users).created_at

    if (!rawDate) {
      return null
    }

    return parseApiDate(rawDate)
  }

  return parseRuDateTime((item as Obrs).time_in)
}

const data = computed<DataRecord[]>(() => {
  const dates = getDatesByPeriod(normalizedRange.value)
  const buckets = new Map<number, number>(
    dates.map(date => [normalizePeriodDate(date).getTime(), 0])
  )

  for (const item of props.sourceItems) {
    const itemDate = parseItemDate(item)

    if (!itemDate || !isWithinInterval(itemDate, normalizedRange.value)) {
      continue
    }

    const bucketKey = normalizePeriodDate(itemDate).getTime()
    buckets.set(bucketKey, (buckets.get(bucketKey) ?? 0) + 1)
  }

  return dates.map(date => {
    const normalizedDate = normalizePeriodDate(date)

    return {
      date: normalizedDate,
      amount: buckets.get(normalizedDate.getTime()) ?? 0
    }
  })
})

const parsedItemsCount = computed(() => props.sourceItems.filter(item => Boolean(parseItemDate(item))).length)
const inRangeItemsCount = computed(() => props.sourceItems.filter((item) => {
  const itemDate = parseItemDate(item)
  return itemDate ? isWithinInterval(itemDate, normalizedRange.value) : false
}).length)

const x = (_: DataRecord, i: number) => i
const y = (d: DataRecord) => d.amount

const total = computed(() => data.value.reduce((acc: number, { amount }) => acc + amount, 0))
const hasData = computed(() => data.value.some(({ amount }) => amount > 0))

const chartTitle = computed(() => props.mode === 'users' ? 'Созданные пользователи' : 'Добавленные образцы')

const formatNumber = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format

const formatDate = (date: Date): string => {
  return ({
    daily: format(date, 'd MMM'),
    weekly: format(date, 'd MMM'),
    monthly: format(date, 'MMM yyyy')
  })[props.period]
}

const xTicks = (i: number) => {
  if (i === 0 || i === data.value.length - 1 || !data.value[i]) {
    return ''
  }

  return formatDate(data.value[i].date)
}

const template = (d: DataRecord) => `${formatDate(d.date)}: ${formatNumber(d.amount)}`
</script>

<template>
  <UCard :ui="{ root: 'overflow-visible', body: 'px-0! pt-0! pb-3!' }">
    <template #header>
      <div>
        <p class="text-xs text-muted uppercase mb-1.5">
          {{ chartTitle }}
        </p>
        <p class="text-3xl text-highlighted font-semibold">
          {{ formatNumber(total) }}
        </p>
      </div>
    </template>

    <div ref="chartWrapperRef" class="w-full">
      <VisXYContainer
        v-if="hasData"
        :data="data"
        :padding="{ top: 40 }"
        class="h-96"
        :width="chartWidth"
      >
        <VisLine
          :x="x"
          :y="y"
          color="var(--ui-primary)"
        />
        <VisArea
          :x="x"
          :y="y"
          color="var(--ui-primary)"
          :opacity="0.1"
        />

        <VisAxis
          type="x"
          :x="x"
          :tick-format="xTicks"
        />

        <VisCrosshair
          color="var(--ui-primary)"
          :template="template"
        />

        <VisTooltip />
      </VisXYContainer>

      <div
        v-else
        class="h-96 flex items-center justify-center px-6 text-center text-sm text-muted"
      >
        <div class="space-y-2">
          <p>Нет данных за выбранный период. Попробуйте изменить диапазон дат.</p>
          <p class="text-xs">
            Загружено записей: {{ formatNumber(props.sourceItems.length) }}. В диапазон попало: {{ formatNumber(inRangeItemsCount) }}.
          </p>
          <p class="text-xs">
            Успешно распознано дат: {{ formatNumber(parsedItemsCount) }}.
          </p>
        </div>
      </div>
    </div>
  </UCard>
</template>

<style scoped>
.unovis-xy-container {
  --vis-crosshair-line-stroke-color: var(--ui-primary);
  --vis-crosshair-circle-stroke-color: var(--ui-bg);

  --vis-axis-grid-color: var(--ui-border);
  --vis-axis-tick-color: var(--ui-border);
  --vis-axis-tick-label-color: var(--ui-text-dimmed);

  --vis-tooltip-background-color: var(--ui-bg);
  --vis-tooltip-border-color: var(--ui-border);
  --vis-tooltip-text-color: var(--ui-text-highlighted);
}
</style>
