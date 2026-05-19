import type { ApiListResponse, ApiOneResponse } from '~/types/api'

type Fetcher = <R>(
  request: string,
  options?: Parameters<typeof $fetch>[1]
) => Promise<R>


export class CrudClient<T> {
  constructor(
    private readonly resource: string,
    private readonly fetcher: Fetcher
  ) {}

  getAll(params: Record<string, any> = {}) {
    return this.fetcher<ApiListResponse<T>>(this.resource, { query: params })
  }

  getById(id: number | string) {
    return this.fetcher<ApiOneResponse<T>>(`${this.resource}/${id}`)
  }

  create(data: Partial<T>) {
    return this.fetcher<T>(this.resource, {
      method: 'POST',
      body: data
    })
  }

  update(id: number | string, data: Partial<T>) {
    return this.fetcher<T>(`${this.resource}/${id}`, {
      method: 'PUT',
      body: data
    })
  }

  delete(id: number | string) {
    return this.fetcher<void>(`${this.resource}/${id}`, {
      method: 'DELETE'
    })
  }
}