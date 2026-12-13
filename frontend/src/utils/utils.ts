import type { AxiosResponse } from 'axios'

export interface ApiResponse<T> {
  data: T
  status: number
  time: number
}

export interface ApiHandlerParameter<T> {
  loadingOn: () => void
  loadingOff: () => void
  apiCall: () => Promise<AxiosResponse<T>>
  setter: (data: ApiResponse<T>) => void
}

export const ApiHandler = async <T>({
  loadingOn,
  loadingOff,
  apiCall,
  setter,
}: ApiHandlerParameter<T>) => {
  const start = performance.now()
  try {
    loadingOn()
    const response = await apiCall()
    setter({
      data: response.data,
      status: response.status,
      time: Math.round(performance.now() - start),
    })
  } finally {
    loadingOff()
  }
}
