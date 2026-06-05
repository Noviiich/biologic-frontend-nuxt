<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import type { Obrs, Period, Range, Users } from '~/types'
import type { ApiListResponse } from '~/types/api'

const { isNotificationsSlideoverOpen } = useDashboard()
const { user } = useAuth()
const api = useApiClient()
const { unreadCount, chipText } = useProjectNotifications()

const items = computed<DropdownMenuItem[][]>(() => {
  const baseItems: DropdownMenuItem[] = [{
    label: 'Направления',
    icon: 'i-lucide-compass',
    to: '/naprs'
  }, {
    label: 'Образцы',
    icon: 'i-lucide-box',
    to: '/obrs'
  }, {
    label: 'Протоколы',
    icon: 'i-lucide-file-text',
    to: '/protocols'
  }]

  if (user.value?.role?.name === 'администратор') {
    baseItems.push({
      label: 'Пользователи',
      icon: 'i-lucide-users-round',
      to: '/users'
    })
  }

  return [baseItems]
})

const range = shallowRef<Range>({
  start: new Date(2020, 0, 1),
  end: new Date()
})
const period = ref<Period>('daily')

const chartMode = computed<'users' | 'obrs'>(() =>
  user.value?.role?.name === 'администратор' ? 'users' : 'obrs'
)

const { data: chartSource } = await useAsyncData<ApiListResponse<Users | Obrs>>(
  'home-chart-page-source',
  async () => {
    if (chartMode.value === 'users') {
      return await api.users.getAll()
    }
    return await api.obrs.getAll()
  },
  {
    watch: [chartMode],
    default: () => ({
      status: 200,
      data: [],
      meta: null
    })
  }
)

const chartSourceItems = computed<(Users | Obrs)[]>(() => chartSource.value?.data ?? [])
</script>

<template>
  <UDashboardPanel id="home">
    <template #header>
      <UDashboardNavbar title="Home" :ui="{ right: 'gap-3' }">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>

        <template #right>
          <UTooltip text="События проекта" :shortcuts="['N']">
            <UButton
              color="neutral"
              variant="ghost"
              square
              @click="isNotificationsSlideoverOpen = true"
            >
              <UChip
                :show="unreadCount > 0"
                :text="chipText"
                color="error"
                inset
              >
                <UIcon name="i-lucide-bell" class="size-5 shrink-0" />
              </UChip>
            </UButton>
          </UTooltip>

          <UDropdownMenu :items="items">
            <UButton icon="i-lucide-plus" size="md" class="rounded-full" />
          </UDropdownMenu>
        </template>
      </UDashboardNavbar>

      <UDashboardToolbar>
        <template #left>
          <!-- NOTE: The `-ms-1` class is used to align with the `DashboardSidebarCollapse` button here. -->
          <HomeDateRangePicker v-model="range" class="-ms-1" />

          <HomePeriodSelect v-model="period" :range="range" />
        </template>
      </UDashboardToolbar>
    </template>

    <template #body>
      <HomeStats :period="period" :range="range" />
      <HomeChart
        :period="period"
        :range="range"
        :mode="chartMode"
        :source-items="chartSourceItems"
      />
      <HomeSales :period="period" :range="range" />
    </template>
  </UDashboardPanel>
</template>
