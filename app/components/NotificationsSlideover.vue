<script setup lang="ts">
import { formatTimeAgo } from '@vueuse/core'

const { isNotificationsSlideoverOpen } = useDashboard()
const { notifications, status } = useProjectNotifications()

const isLoading = computed(() => status.value === 'pending')
</script>

<template>
  <USlideover
    v-model:open="isNotificationsSlideoverOpen"
    title="События проекта"
  >
    <template #body>
      <div
        v-if="isLoading"
        class="px-3 py-4 text-sm text-muted"
      >
        Загружаю события...
      </div>

      <div
        v-else-if="notifications.length === 0"
        class="px-3 py-4 text-sm text-muted"
      >
        Актуальных событий нет.
      </div>

      <template v-else>
        <NuxtLink
          v-for="notification in notifications"
          :key="notification.id"
          :to="notification.to"
          class="px-3 py-2.5 rounded-md hover:bg-elevated/50 flex items-center gap-3 relative -mx-3 first:-mt-3 last:-mb-3"
        >
          <UChip
            :color="notification.color"
            inset
          >
            <div class="size-10 rounded-full bg-elevated flex items-center justify-center">
              <UIcon :name="notification.icon" class="size-5 text-highlighted shrink-0" />
            </div>
          </UChip>

          <div class="text-sm flex-1">
            <p class="flex items-center justify-between gap-3">
              <span class="text-highlighted font-medium">{{ notification.title }}</span>

              <time
                v-if="notification.date"
                :datetime="notification.date.toISOString()"
                class="text-muted text-xs shrink-0"
                v-text="formatTimeAgo(notification.date)"
              />
            </p>

            <p class="text-dimmed">
              {{ notification.body }}
            </p>
          </div>
        </NuxtLink>
      </template>
    </template>
  </USlideover>
</template>
