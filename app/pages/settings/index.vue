<script setup lang="ts">
const { user } = useAuth()

const profile = computed(() => {
  const currentUser = user.value

  return {
    fullName: currentUser?.full_name || currentUser?.username || 'Пользователь',
    username: currentUser?.username || '—',
    email: currentUser?.email || '—',
    roleName: currentUser?.role?.name || '—',
    roleRights: currentUser?.role?.user_rights || '—',
    userCod: currentUser?.user_cod || '—',
    podrName: currentUser?.podr_name || '—',
    reg: Boolean(currentUser?.reg),
    center: Boolean(currentUser?.center),
    lab: Boolean(currentUser?.lab)
  }
})

const badges = computed(() => ([
  {
    label: 'Регистратор',
    active: profile.value.reg
  },
  {
    label: 'Руководитель центра',
    active: profile.value.center
  },
  {
    label: 'Руководитель лаборатории',
    active: profile.value.lab
  }
]))
</script>

<template>
  <div class="space-y-6">
    <UPageCard
      title="Профиль"
      description="Актуальная информация о вашей учётной записи и правах доступа."
      variant="naked"
    />

    <UPageCard variant="subtle" :ui="{ container: 'gap-y-6' }">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div class="flex items-center gap-4">
          <UAvatar :alt="profile.fullName" size="3xl" />

          <div>
            <h2 class="text-xl font-semibold text-highlighted">
              {{ profile.fullName }}
            </h2>
            <p class="mt-1 text-sm text-muted">
              {{ profile.username }}
            </p>
          </div>
        </div>

        <UBadge color="primary" variant="soft" class="w-fit">
          {{ profile.roleName }}
        </UBadge>
      </div>

      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
          <p class="text-xs font-medium uppercase tracking-wide text-muted">Email</p>
          <p class="mt-2 text-base font-semibold text-highlighted">{{ profile.email }}</p>
        </div>
        <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
          <p class="text-xs font-medium uppercase tracking-wide text-muted">Код оператора</p>
          <p class="mt-2 text-base font-semibold text-highlighted">{{ profile.userCod }}</p>
        </div>
        <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
          <p class="text-xs font-medium uppercase tracking-wide text-muted">Подразделение</p>
          <p class="mt-2 text-base font-semibold text-highlighted">{{ profile.podrName }}</p>
        </div>
        <div class="rounded-2xl bg-default p-4 ring-1 ring-default">
          <p class="text-xs font-medium uppercase tracking-wide text-muted">Роль</p>
          <p class="mt-2 text-base font-semibold text-highlighted">{{ profile.roleName }}</p>
        </div>
      </div>

      <div class="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <div class="rounded-3xl border border-default bg-default/40 p-5">
          <h3 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
            <UIcon name="i-lucide-user-round" class="size-5 text-primary-500" />
            Основные данные
          </h3>

          <div class="grid gap-4">
            <div>
              <p class="text-sm text-muted">ФИО</p>
              <p class="mt-1 font-medium text-highlighted">{{ profile.fullName }}</p>
            </div>
            <div>
              <p class="text-sm text-muted">Логин</p>
              <p class="mt-1 font-medium text-highlighted">{{ profile.username }}</p>
            </div>
            <div>
              <p class="text-sm text-muted">Email</p>
              <p class="mt-1 font-medium text-highlighted">{{ profile.email }}</p>
            </div>
            <div>
              <p class="text-sm text-muted">Подразделение</p>
              <p class="mt-1 font-medium text-highlighted">{{ profile.podrName }}</p>
            </div>
          </div>
        </div>

        <div class="rounded-3xl border border-default bg-default/40 p-5">
          <h3 class="mb-4 flex items-center gap-2 font-semibold text-highlighted">
            <UIcon name="i-lucide-shield-check" class="size-5 text-primary-500" />
            Права доступа
          </h3>

          <div class="space-y-3">
            <div class="rounded-2xl bg-default px-4 py-3 ring-1 ring-default">
              <p class="text-sm text-muted">Тип доступа</p>
              <p class="mt-1 font-medium text-highlighted">{{ profile.roleName }}</p>
            </div>

            <div class="rounded-2xl bg-default px-4 py-3 ring-1 ring-default">
              <p class="text-sm text-muted">Описание прав</p>
              <p class="mt-1 whitespace-pre-line font-medium text-highlighted">{{ profile.roleRights }}</p>
            </div>

            <div class="flex flex-wrap gap-2">
              <UBadge
                v-for="badge in badges"
                :key="badge.label"
                :color="badge.active ? 'success' : 'neutral'"
                variant="soft"
              >
                {{ badge.label }}
              </UBadge>
            </div>
          </div>
        </div>
      </div>
    </UPageCard>
  </div>
</template>
