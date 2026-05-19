<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const route = useRoute()
const toast = useToast()
const { token, user } = useAuth()

const open = ref(false)
const isLoginPage = computed(() => route.path === '/login')
const canRenderLayout = computed(() => Boolean(token.value) && !isLoginPage.value)
const isAdmin = computed(() => user.value?.role?.name === 'администратор')

const mainLinks = computed(() => {
  const items: NavigationMenuItem[] = [{
  label: 'Home',
  icon: 'i-lucide-house',
  to: '/',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Inbox',
  icon: 'i-lucide-inbox',
  to: '/inbox',
  badge: '4',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Customers',
  icon: 'i-lucide-users',
  to: '/customers',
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
  label: 'Settings',
  to: '/settings',
  icon: 'i-lucide-settings',
  defaultOpen: true,
  type: 'trigger',
  children: [{
    label: 'General',
    to: '/settings',
    exact: true,
    onSelect: () => {
      open.value = false
    }
  }, {
    label: 'Members',
    to: '/settings/members',
    onSelect: () => {
      open.value = false
    }
  }, {
    label: 'Notifications',
    to: '/settings/notifications',
    onSelect: () => {
      open.value = false
    }
  }, {
    label: 'Security',
    to: '/settings/security',
    onSelect: () => {
      open.value = false
    }
  }]
})

  return items
})

const secondaryLinks = [[{
  label: 'Документация',
  icon: 'i-lucide-book',
  to: '/docs',
  target: '_blank'
}]] satisfies NavigationMenuItem[][]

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
        <TeamsMenu :collapsed="collapsed" />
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

        <UNavigationMenu
          :collapsed="collapsed"
          :items="secondaryLinks[0]"
          orientation="vertical"
          tooltip
          class="mt-auto"
        />
      </template>

      <template #footer="{ collapsed }">
        <UserMenu :collapsed="collapsed" />
      </template>
    </UDashboardSidebar>

    <slot />

    <NotificationsSlideover />
  </UDashboardGroup>
</template>
