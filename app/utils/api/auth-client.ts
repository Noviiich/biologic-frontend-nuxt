export class AuthClient {
  constructor(
    private readonly resource: string,
    private readonly fetcher: typeof $fetch
  ) {}

  login(data: { username: string; password: string }) {
    return this.fetcher(`${this.resource}/login`, {
      method: 'POST',
      body: data
    })
  }

  changePassword(data: {
    current_password: string
    new_password: string
    confirm_password: string
  }) {
    return this.fetcher<{ status: number; message: string }>(`${this.resource}/change-password`, {
      method: 'POST',
      body: data
    })
  }

  logout() {
    return this.fetcher(`${this.resource}/logout`, {
      method: 'POST'
    })
  }
}
