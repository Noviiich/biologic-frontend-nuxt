import type { ApiListResponse } from '~/types/api'
import type { Naprs, Obrs, Results, Users } from '~/types'

export type ProjectNotificationItem = {
  id: string
  title: string
  body: string
  to: string
  icon: string
  color: 'error' | 'warning' | 'primary'
  date: Date | null
}

type ProjectNotificationsSource = {
  naprs: Naprs[]
  obrs: Obrs[]
  results: Results[]
  users: Users[]
}

export function useProjectNotifications() {
  const api = useApiClient()
  const { user } = useAuth()
  const { parseRuDateTime } = useRuDateTimeParser()
  const { parseApiDate } = useApiDateParser()

  const isAdmin = computed(() => user.value?.role?.name === 'администратор')

  async function getListData<T>(loader: Promise<ApiListResponse<T>>): Promise<T[]> {
    try {
      const response = await loader
      return response.data ?? []
    } catch {
      return []
    }
  }

  const { data, status, refresh } = useAsyncData<ProjectNotificationsSource>(
    'project-notifications-source',
    async () => {
      const [naprs, obrs, results, users] = await Promise.all([
        getListData(api.naprs.getAll({ per_page: 5000 })),
        getListData(api.obrs.getAll({ per_page: 5000 })),
        getListData(api.results.getAll({ per_page: 5000 })),
        isAdmin.value ? getListData(api.users.getAll()) : Promise.resolve<Users[]>([])
      ])

      return {
        naprs,
        obrs,
        results,
        users
      }
    },
    {
      watch: [isAdmin],
      default: () => ({
        naprs: [],
        obrs: [],
        results: [],
        users: []
      })
    }
  )

  const notifications = computed<ProjectNotificationItem[]>(() => {
    const items: ProjectNotificationItem[] = []

    for (const napr of data.value.naprs.filter(item => item.urgent)) {
      items.push({
        id: `napr-${napr.id}`,
        title: `Срочное направление #${napr.id}`,
        body: [napr.resobject_name, napr.status_name].filter(Boolean).join(' · ') || 'Требует внимания',
        to: '/naprs',
        icon: 'i-lucide-compass',
        color: 'error',
        date: parseRuDateTime(napr.time_in || napr.time_otbor || napr.time_out)
      })
    }

    for (const obr of data.value.obrs.filter(item => item.urgent)) {
      items.push({
        id: `obr-${obr.id}`,
        title: `Срочный образец #${obr.id}`,
        body: [obr.name, obr.obr_type_name].filter(Boolean).join(' · ') || 'Требует внимания',
        to: '/obrs',
        icon: 'i-lucide-box',
        color: 'error',
        date: parseRuDateTime(obr.time_in || obr.time_out)
      })
    }

    for (const result of data.value.results.filter((item) =>
      item.status_id === 3 || item.status_name?.toLowerCase().includes('процесс')
    )) {
      items.push({
        id: `result-${result.id}`,
        title: `Результат в работе #${result.id}`,
        body: [result.obr_name, result.podr_name].filter(Boolean).join(' · ') || 'Статус: в процессе',
        to: '/results',
        icon: 'i-lucide-activity',
        color: 'warning',
        date: parseRuDateTime(result.time_in || result.time_out)
      })
    }

    if (isAdmin.value) {
      const recentUsers = [...data.value.users]
        .map(user => ({
          user,
          date: parseApiDate(user.created_at)
        }))
        .filter(item => Boolean(item.date))
        .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0))
        .slice(0, 5)

      for (const { user: projectUser, date } of recentUsers) {
        items.push({
          id: `user-${projectUser.id}`,
          title: `Пользователь #${projectUser.id}`,
          body: projectUser.full_name || projectUser.username,
          to: '/users',
          icon: 'i-lucide-users-round',
          color: 'primary',
          date
        })
      }
    }

    return items
      .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0))
      .slice(0, 12)
  })

  const unreadCount = computed(() => notifications.value.length)
  const chipText = computed(() => unreadCount.value > 99 ? '99+' : String(unreadCount.value))

  return {
    notifications,
    unreadCount,
    chipText,
    status,
    refresh
  }
}
