import api from '@/services/api'
import type { AxiosRequestConfig } from 'axios'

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
  return (
    !!v &&
    typeof v === 'object' &&
    'status' in v &&
    typeof (v as any).status === 'boolean' &&
    'message' in v &&
    typeof (v as any).message === 'string'
  )
}

function toApiError(err: any): ApiError {
  const statusCode = err?.response?.status
  const payload = err?.response?.data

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
      err?.message ||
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
  } catch (err: any) {
    throw toApiError(err)
  }
}

export const apiClient = {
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

