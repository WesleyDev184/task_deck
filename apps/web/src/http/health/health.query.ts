import { AxiosInstance } from '@/http/axios-instance'
import { queryOptions } from '@tanstack/react-query'
import type { HealthResponse } from './dto/health.dto'

export function HealthServiceQuery() {
  return queryOptions<HealthResponse>({
    queryKey: ['health'],
    queryFn: async () => {
      const response = await AxiosInstance.get<HealthResponse>('/health')
      return response.data
    },
  })
}
