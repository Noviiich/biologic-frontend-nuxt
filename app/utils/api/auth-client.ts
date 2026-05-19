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

  logout() {
    return this.fetcher(`${this.resource}/logout`, {
      method: 'POST'
    })
  }
}