import api from '@/services/api'
import type { AxiosRequestConfig } from 'axios'
import type { Paginated } from '@/types/pagination'

export type ApiSuccess<T> = { status: true; message: string; data: T }
export type ApiFailure = { status: false; message: string; error?: string; data?: null }
export type ApiEnvelope<T> = ApiSuccess<T> | ApiFailure

export class ApiError extends Error {
  statusCode?: number
  backendMessage?: string
  backendError?: string
  details?: unknown

  constructor(opts: {
    message: string
    statusCode?: number
    backendMessage?: string
    backendError?: string
    details?: unknown
  }) {
    super(opts.message)
    this.name = 'ApiError'
    this.statusCode = opts.statusCode
    this.backendMessage = opts.backendMessage
    this.backendError = opts.backendError
    this.details = opts.details
  }
}

function isEnvelope<T>(v: unknown): v is ApiEnvelope<T> {
  if (!v || typeof v !== 'object') return false
  const candidate = v as Record<string, unknown>
  return typeof candidate.status === 'boolean' && typeof candidate.message === 'string'
}

interface ErrorPayload {
  error?: string
  message?: string
}

function toApiError(err: unknown): ApiError {
  const { response, message } = err as { response?: { status?: number; data?: ErrorPayload }; message?: string }
  const statusCode = response?.status
  const payload = response?.data

  if (isEnvelope(payload) && payload.status === false) {
    return new ApiError({
      message: payload.error || payload.message || 'Error del servidor',
      statusCode,
      backendMessage: payload.message,
      backendError: payload.error,
      details: payload,
    })
  }

  return new ApiError({
    message:
      payload?.error ||
      payload?.message ||
      message ||
      'Error al comunicar con el servidor',
    statusCode,
    details: payload,
  })
}

async function request<T>(
  method: 'get' | 'post' | 'put' | 'patch' | 'delete',
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  try {
    const resp = await api.request<ApiEnvelope<T>>({
      method,
      url,
      data: body,
      ...config,
    })

    const payload = resp.data
    if (isEnvelope<T>(payload)) {
      if (payload.status === true) return payload.data
      throw new ApiError({
        message: payload.error || payload.message || 'Error del servidor',
        statusCode: resp.status,
        backendMessage: payload.message,
        backendError: payload.error,
        details: payload,
      })
    }

    // Fallback si el backend no envuelve
    return payload as unknown as T
  } catch (err: unknown) {
    throw toApiError(err)
  }
}

async function requestPage<T>(url: string, config?: AxiosRequestConfig): Promise<Paginated<T>> {
  try {
    const resp = await api.get<Paginated<T>>(url, config)
    return { data: resp.data.data ?? [], pagination: resp.data.pagination }
  } catch (err: unknown) {
    throw toApiError(err)
  }
}

export const apiClient = {
  paginated: <T>(url: string, config?: AxiosRequestConfig) => requestPage<T>(url, config),
  get: <T>(url: string, config?: AxiosRequestConfig) =>
    request<T>('get', url, undefined, config),
  post: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    request<T>('post', url, body, config),
  put: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    request<T>('put', url, body, config),
  patch: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    request<T>('patch', url, body, config),
  delete: <T>(url: string, config?: AxiosRequestConfig) =>
    request<T>('delete', url, undefined, config),
}

