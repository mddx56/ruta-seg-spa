import { apiClient } from '@/services/api-client'
import type { Fine, FineType } from '@/types/micro'

export const getFines = () => apiClient.get<Fine[]>('/fines')

export const getFine = (id: string) => apiClient.get<Fine>(`/fines/${id}`)

export const voidFine = (id: string, notes?: string) =>
    apiClient.patch<Fine>(`/fines/${id}/void`, notes ? { notes } : undefined)

export const getFineTypes = () => apiClient.get<FineType[]>('/fine-types')
