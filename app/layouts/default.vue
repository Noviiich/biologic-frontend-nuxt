<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const route = useRoute()
const toast = useToast()
const { token, user } = useAuth()

const open = ref(false)
const projectTitle = 'Biologic'
const projectSubtitle = 'Панель управления'
const isLoginPage = computed(() => route.path === '/login')
const canRenderLayout = computed(() => Boolean(token.value) && !isLoginPage.value)
const isAdmin = computed(() => user.value?.role?.name === 'администратор')
const searchGroups = computed(() => {
  const navigationItems = [{
    label: 'Главная',
    description: 'Сводка по системе и графики',
    icon: 'i-lucide-house',
    to: '/'
  }, {
    label: 'Направления',
    description: 'Журнал направлений',
    icon: 'i-lucide-compass',
    to: '/naprs'
  }, {
    label: 'Образцы',
    description: 'Список поступивших образцов',
    icon: 'i-lucide-box',
    to: '/obrs'
  }, {
    label: 'Протоколы',
    description: 'Просмотр и управление протоколами',
    icon: 'i-lucide-file-text',
    to: '/protocols'
  }, {
    label: 'Результаты',
    description: 'Результаты исследований',
    icon: 'i-lucide-activity',
    to: '/results'
  }, {
    label: 'Санитарные врачи',
    description: 'Справочник санитарных врачей',
    icon: 'i-lucide-stethoscope',
    to: '/sandoctors'
  }, {
    label: 'Подразделения',
    description: 'Справочник подразделений',
    icon: 'i-lucide-building',
    to: '/podrs'
  }, {
    label: 'Типы образцов',
    description: 'Настройка типов образцов',
    icon: 'i-lucide-boxes',
    to: '/obr-types'
  }, {
    label: 'Показатели',
    description: 'Справочник показателей',
    icon: 'i-lucide-test-tube-diagonal',
    to: '/poks'
  }, {
    label: 'Цели',
    description: 'Справочник целей',
    icon: 'i-lucide-target',
    to: '/targets'
  }, {
    label: 'Объекты',
    description: 'Справочник объектов',
    icon: 'i-lucide-building-2',
    to: '/resobjects'
  }, {
    label: 'Типы протоколов',
    description: 'Настройка типов протоколов',
    icon: 'i-lucide-files',
    to: '/protocol-types'
  }, {
    label: 'Заключения',
    description: 'Шаблоны заключений',
    icon: 'i-lucide-scroll-text',
    to: '/zakls'
  }]

  if (isAdmin.value) {
    navigationItems.push({
      label: 'Пользователи',
      description: 'Управление пользователями системы',
      icon: 'i-lucide-users-round',
      to: '/users'
    })
  }

  const settingsItems = [{
    label: 'Профиль',
    description: 'Общая информация о пользователе',
    icon: 'i-lucide-user',
    to: '/settings'
  }, {
    label: 'Безопасность',
    description: 'Параметры безопасности аккаунта',
    icon: 'i-lucide-shield',
    to: '/settings/security'
  }]

  if (isAdmin.value) {
    settingsItems.push({
      label: 'Журнал безопасности',
      description: 'События входа и изменений в системе',
      icon: 'i-lucide-clipboard-list',
      to: '/settings/security-log'
    })
  }

  return [{
    id: 'navigation',
    label: 'Навигация',
    items: navigationItems
  }, {
    id: 'settings',
    label: 'Настройки',
    items: settingsItems
  }]
})

const mainLinks = computed(() => {
  const items: NavigationMenuItem[] = [{
  label: 'Home',
  icon: 'i-lucide-house',
  to: '/',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Направления',
  to: '/naprs',
  icon: 'i-lucide-compass',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Образцы',
  to: '/obrs',
  icon: 'i-lucide-box',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Санитарные врачи',
  to: '/sandoctors',
  icon: 'i-lucide-stethoscope',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Подразделения',
  to: '/podrs',
  icon: 'i-lucide-building',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Типы образцов',
  to: '/obr-types',
  icon: 'i-lucide-boxes',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Показатели',
  to: '/poks',
  icon: 'i-lucide-test-tube-diagonal',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Цели',
  to: '/targets',
  icon: 'i-lucide-target',
  onSelect: () => {
    open.value = false
  }
},  {
  label: 'Результаты',
  to: '/results',
  icon: 'i-lucide-activity',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Объекты',
  to: '/resobjects',
  icon: 'i-lucide-building-2',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Типы протоколов',
  to: '/protocol-types',
  icon: 'i-lucide-files',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Заключения',
  to: '/zakls',
  icon: 'i-lucide-scroll-text',
  onSelect: () => {
    open.value = false
  }
}]

  if (isAdmin.value) {
    items.push({
  label: 'Пользователи',
  to: '/users',
  icon: 'i-lucide-users-round',
  onSelect: () => {
    open.value = false
  }
    })
  }

  items.push({
  label: 'Протоколы',
  to: '/protocols',
  icon: 'i-lucide-file-text',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Настройки',
  to: '/settings',
  icon: 'i-lucide-settings',
  defaultOpen: true,
  type: 'trigger',
  children: [{
    label: 'Профиль',
    to: '/settings',
    exact: true,
    onSelect: () => {
      open.value = false
    }
  }, {
    label: 'Безопасность',
    to: '/settings/security',
    onSelect: () => {
      open.value = false
    }
  }]
})

  if (isAdmin.value) {
    const settingsItem = items[items.length - 1]

    if ('children' in settingsItem && Array.isArray(settingsItem.children)) {
      settingsItem.children.push({
        label: 'Журнал безопасности',
        to: '/settings/security-log',
        onSelect: () => {
          open.value = false
        }
      })
    }
  }

  return items
})

onMounted(async () => {
  const cookie = useCookie('cookie-consent')
  if (cookie.value === 'accepted') {
    return
  }

  toast.add({
    title: 'We use first-party cookies to enhance your experience on our website.',
    duration: 0,
    close: false,
    actions: [{
      label: 'Accept',
      color: 'neutral',
      variant: 'outline',
      onClick: () => {
        cookie.value = 'accepted'
      }
    }, {
      label: 'Opt out',
      color: 'neutral',
      variant: 'ghost'
    }]
  })
})
</script>

<template>
  <slot v-if="isLoginPage" />

  <UDashboardGroup v-else-if="canRenderLayout" unit="rem">
    <UDashboardSidebar
      id="default"
      v-model:open="open"
      collapsible
      resizable
      class="bg-elevated/25"
      :ui="{ footer: 'lg:border-t lg:border-default' }"
    >
      <template #header="{ collapsed }">
        <NuxtLink
          to="/"
          :aria-label="projectTitle"
          class="rounded-lg hover:bg-elevated/60 transition-colors"
          :class="collapsed
            ? 'mx-auto flex size-10 items-center justify-center'
            : 'flex items-center gap-3 px-2 py-2'"
          @click="open = false"
        >
          <div
            class="flex shrink-0 items-center justify-center bg-primary/10 text-primary ring ring-inset ring-primary/20 transition-all"
            :class="collapsed ? 'size-8 rounded-lg' : 'size-10 rounded-xl'"
          >
            <UIcon name="i-lucide-flask-conical" class="size-5" />
          </div>

          <div v-if="!collapsed" class="min-w-0">
            <p class="truncate text-sm font-semibold text-highlighted">
              {{ projectTitle }}
            </p>
            <p class="truncate text-xs text-muted">
              {{ projectSubtitle }}
            </p>
          </div>
        </NuxtLink>
      </template>

      <template #default="{ collapsed }">
        <UDashboardSearchButton :collapsed="collapsed" class="bg-transparent ring-default" />

        <UNavigationMenu
          :collapsed="collapsed"
          :items="mainLinks"
          orientation="vertical"
          tooltip
          popover
        />
      </template>

      <template #footer="{ collapsed }">
        <UserMenu :collapsed="collapsed" />
      </template>
    </UDashboardSidebar>

    <slot />

    <NotificationsSlideover />

    <UDashboardSearch
      :groups="searchGroups"
      shortcut="meta_k"
      placeholder="Поиск по разделам проекта..."
      :color-mode="false"
      close
    />
  </UDashboardGroup>
</template>
