export type ApiListResponse<T> = {
  status: number
  data: T[]
  meta: unknown
}

export type ApiOneResponse<T> = {
  status: number
  data: T
}