export default defineNuxtRouteMiddleware((to) => {
  const token = useCookie('token')

  // чтобы не было бесконечного редиректа на /login
  if (to.path === '/login') {
    return
  }

  if (!token.value) {
    return navigateTo('/login')
  }
})