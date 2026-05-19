<script setup lang="ts">
import type { AuthFormField, FormSubmitEvent } from '@nuxt/ui'

definePageMeta({
  layout: false
})

const fields = ref<AuthFormField[]>([
  {
    name: 'username',
    type: 'text',
    label: 'Username',
    required: true
  },
  {
    name: 'password',
    type: 'password',
    label: 'Password',
    required: true
  }
])

type LoginForm = {
  username: string
  password: string
}

type LoginResponse = {
  center?: boolean
  email?: string | null
  full_name?: string | null
  id?: number
  lab?: boolean
  podr_id?: number | null
  podr_name?: string | null
  reg?: boolean
  role?: {
    name?: string | null
    user_rights?: string | null
  } | null
  token: string
  user_cod?: string | null
  user_type_id?: number | null
  username: string
}

type AuthUser = {
  center?: boolean
  email?: string | null
  full_name?: string | null
  id?: number
  lab?: boolean
  podr_id?: number | null
  podr_name?: string | null
  reg?: boolean
  role?: {
    name?: string | null
    user_rights?: string | null
  } | null
  user_cod?: string | null
  user_type_id?: number | null
  username: string
}

const loading = ref(false)
const errorMessage = ref('')
const toast = useToast()
const onSubmit = async (event: FormSubmitEvent<LoginForm>) => {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await $fetch<LoginResponse>('http://localhost:8080/api/auth/login', {
      method: 'POST',
      body: {
        username: event.data.username,
        password: event.data.password
      }
    })

    const token = useCookie('token')
    const user = useCookie<AuthUser | null>('auth-user')
    token.value = response.token
    user.value = {
      center: response.center ?? false,
      email: response.email ?? null,
      full_name: response.full_name ?? null,
      id: response.id,
      lab: response.lab ?? false,
      podr_id: response.podr_id ?? null,
      podr_name: response.podr_name ?? null,
      reg: response.reg ?? false,
      username: response.username,
      role: response.role ?? null,
      user_cod: response.user_cod ?? null,
      user_type_id: response.user_type_id ?? null
    }

    await navigateTo('/')
  } catch (error) {
    toast.add({
      title: 'Login failed',
      description: 'Invalid username or password',
      color: 'error'
    })
    errorMessage.value = 'Неверный username или пароль'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.18),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#e2e8f0_45%,_#f8fafc_100%)] px-4 py-10">
    <div class="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:32px_32px]" />

    <div class="relative w-full max-w-md rounded-3xl border border-white/60 bg-white/85 p-6 shadow-2xl shadow-slate-300/40 backdrop-blur-xl sm:p-8">
      <div class="mb-6 flex items-center gap-4">
        <div class="flex size-14 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-600 ring-1 ring-sky-500/20">
          <UIcon name="i-lucide-shield-check" class="size-7" />
        </div>

        <div>
          <p class="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">
            Dashboard Access
          </p>
          <h1 class="text-2xl font-semibold text-slate-900">
            Вход в систему
          </h1>
        </div>
      </div>

      <UAuthForm
        title="Login"
        description="Enter your credentials to access your account."
        icon="i-lucide-user"
        :fields="fields"
        :loading="loading"
        class="login-auth-form w-full"
        @submit="onSubmit"
      />

      <p
        v-if="errorMessage"
        class="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        {{ errorMessage }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.login-auth-form :deep(label) {
  color: #334155 !important;
}

.login-auth-form :deep(input) {
  background-color: rgba(255, 255, 255, 0.96) !important;
  color: #0f172a !important;
}

.login-auth-form :deep(input::placeholder) {
  color: #94a3b8 !important;
}

.login-auth-form :deep([data-slot="leading-icon"]),
.login-auth-form :deep([data-slot="trailing-icon"]) {
  color: #64748b !important;
}
</style>
