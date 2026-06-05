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

export const useAuth = () => {
  const token = useCookie<string | null>('token')
  const user = useCookie<AuthUser | null>('auth-user', {
    default: () => null
  })

  const logout = async () => {
    if (token.value) {
      try {
        await useApiClient().auth.logout()
      } catch {
        // Даже если backend недоступен, локальную сессию нужно закрыть.
      }
    }

    token.value = null
    user.value = null

    await navigateTo('/login')
  }

  return {
    token,
    user,
    logout,
  }
}
