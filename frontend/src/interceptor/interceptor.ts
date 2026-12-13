import axios from 'axios'
import { apiBaseUrl } from '../environments/environments'

const BACKEND_ORIGIN = apiBaseUrl.replace(/\/+$/, '')

const api = axios.create({
  baseURL: `${BACKEND_ORIGIN}/api/v1`,
  withCredentials: true,
})

const AUTH_ROUTES = ['/login']

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    const url = String(error?.config?.url ?? '')
    const isAuthRoute = AUTH_ROUTES.some((path) => url.includes(path))

    if (status === 401 && !isAuthRoute) {
      window.dispatchEvent(new Event('auth:expired'))
    }

    const message = String(
      error?.response?.data?.message ?? error?.message ?? 'Something went wrong'
    )

    return Promise.reject(new Error(message))
  }
)

export default api
