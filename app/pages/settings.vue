<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const route = useRoute()
const { user } = useAuth()

const isAdmin = computed(() => user.value?.role?.name === 'администратор')
const isSecurityLogPage = computed(() => route.path === '/settings/security-log')

const links = computed<NavigationMenuItem[][]>(() => {
  const items: NavigationMenuItem[] = [{
    label: 'Профиль',
    icon: 'i-lucide-user',
    to: '/settings',
    exact: true
  }, {
    label: 'Безопасность',
    icon: 'i-lucide-shield',
    to: '/settings/security'
  }]

  if (isAdmin.value) {
    items.push({
      label: 'Журнал безопасности',
      icon: 'i-lucide-clipboard-list',
      to: '/settings/security-log'
    })
  }

  return [items]
})
</script>

<template>
  <UDashboardPanel id="settings" :ui="{ body: 'lg:py-12' }">
    <template #header>
      <UDashboardNavbar title="Настройки">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>

      <UDashboardToolbar>
        <!-- NOTE: The `-mx-1` class is used to align with the `DashboardSidebarCollapse` button here. -->
        <UNavigationMenu :items="links" highlight class="-mx-1 flex-1" />
      </UDashboardToolbar>
    </template>

    <template #body>
      <div
        class="flex w-full flex-col gap-4 sm:gap-6 lg:gap-12 mx-auto"
        :class="isSecurityLogPage ? 'lg:max-w-6xl' : 'lg:max-w-2xl'"
      >
        <NuxtPage />
      </div>
    </template>
  </UDashboardPanel>
</template>
