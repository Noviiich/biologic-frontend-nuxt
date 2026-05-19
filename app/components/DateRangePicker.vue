<script setup lang="ts">
import { DateFormatter, getLocalTimeZone, CalendarDate, today } from '@internationalized/date'
import type { Range } from '~/types'

const df = new DateFormatter('ru-RU', {
  dateStyle: 'medium'
})

const selected = defineModel<Range>({
  default: () => ({
    start: new Date(2023, 0, 1),
    end: new Date()
  })
})

const ranges = [
  {
    label: 'С 1 января 2023',
    getValue: () => ({
      start: new Date(2023, 0, 1),
      end: new Date()
    })
  },
  {
    label: 'Последние 30 дней',
    getValue: () => {
      const endDate = today(getLocalTimeZone())
      const startDate = endDate.subtract({ days: 30 })

      return {
        start: startDate.toDate(getLocalTimeZone()),
        end: endDate.toDate(getLocalTimeZone())
      }
    }
  },
  {
    label: 'Последние 3 месяца',
    getValue: () => {
      const endDate = today(getLocalTimeZone())
      const startDate = endDate.subtract({ months: 3 })

      return {
        start: startDate.toDate(getLocalTimeZone()),
        end: endDate.toDate(getLocalTimeZone())
      }
    }
  },
  {
    label: 'Последний год',
    getValue: () => {
      const endDate = today(getLocalTimeZone())
      const startDate = endDate.subtract({ years: 1 })

      return {
        start: startDate.toDate(getLocalTimeZone()),
        end: endDate.toDate(getLocalTimeZone())
      }
    }
  }
]

const toCalendarDate = (date: Date) => {
  return new CalendarDate(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate()
  )
}

const calendarRange = computed({
  get: () => ({
    start: selected.value.start ? toCalendarDate(selected.value.start) : undefined,
    end: selected.value.end ? toCalendarDate(selected.value.end) : undefined
  }),
  set: (newValue: { start: CalendarDate | null, end: CalendarDate | null }) => {
    selected.value = {
      start: newValue.start ? newValue.start.toDate(getLocalTimeZone()) : new Date(2023, 0, 1),
      end: newValue.end ? newValue.end.toDate(getLocalTimeZone()) : new Date()
    }
  }
})

const label = computed(() => {
  if (!selected.value.start) {
    return 'Выберите период'
  }

  if (!selected.value.end) {
    return df.format(selected.value.start)
  }

  return `${df.format(selected.value.start)} - ${df.format(selected.value.end)}`
})

const isSameDay = (left: Date, right: Date) => {
  return left.getFullYear() === right.getFullYear()
    && left.getMonth() === right.getMonth()
    && left.getDate() === right.getDate()
}

const isRangeSelected = (range: typeof ranges[number]) => {
  const value = range.getValue()

  return isSameDay(selected.value.start, value.start)
    && isSameDay(selected.value.end, value.end)
}

const selectRange = (range: typeof ranges[number]) => {
  selected.value = range.getValue()
}
</script>

<template>
  <UPopover :content="{ align: 'start' }" :modal="true">
    <UButton
      color="neutral"
      variant="ghost"
      icon="i-lucide-calendar"
      class="data-[state=open]:bg-elevated group"
    >
      <span class="truncate">
        {{ label }}
      </span>

      <template #trailing>
        <UIcon
          name="i-lucide-chevron-down"
          class="size-5 shrink-0 text-dimmed transition-transform duration-200 group-data-[state=open]:rotate-180"
        />
      </template>
    </UButton>

    <template #content>
      <div class="flex items-stretch sm:divide-x divide-default">
        <div class="hidden sm:flex flex-col justify-center">
          <UButton
            v-for="(range, index) in ranges"
            :key="index"
            :label="range.label"
            color="neutral"
            variant="ghost"
            class="rounded-none px-4"
            :class="[isRangeSelected(range) ? 'bg-elevated' : 'hover:bg-elevated/50']"
            truncate
            @click="selectRange(range)"
          />
        </div>

        <UCalendar
          v-model="calendarRange"
          class="p-2"
          :number-of-months="2"
          range
        />
      </div>
    </template>
  </UPopover>
</template>