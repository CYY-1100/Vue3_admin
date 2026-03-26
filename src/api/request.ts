import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios'
import { ElMessage } from 'element-plus'

const BASE_URL = '/api'

const service: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json;charset=UTF-8',
  },
})

service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error: AxiosError) => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

service.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data as { code?: number; msg?: string; data?: any }
    const { code, msg, data } = res

    if (code === 200 || code === 0) {
      return data
    }

    if (code === 401) {
      ElMessage.error('登录已过期，请重新登录')
      localStorage.clear()
      window.location.href = '/#/login'
      return Promise.reject(new Error('登录已过期'))
    }

    ElMessage.error(msg || '请求失败')
    return Promise.reject(new Error(msg || '请求失败'))
  },
  (error: AxiosError) => {
    if (error.response) {
      const { status, data } = error.response as { status: number; data: { msg?: string } }

      switch (status) {
        case 400:
          ElMessage.error(data?.msg || '参数错误')
          break
        case 401:
          ElMessage.error('未授权，请登录')
          localStorage.clear()
          window.location.href = '/#/login'
          break
        case 403:
          ElMessage.error('拒绝访问')
          break
        case 404:
          ElMessage.error('请求地址不存在')
          break
        case 500:
          ElMessage.error('服务器错误')
          break
        default:
          ElMessage.error(data?.msg || '网络错误')
      }
    } else if (error.request) {
      ElMessage.error('网络连接失败')
    } else {
      ElMessage.error(error.message)
    }
    return Promise.reject(error)
  }
)

export interface RequestConfig<T = any> extends AxiosRequestConfig {
  url: string
  data?: T
  params?: T
}

export function get<T = any>(config: RequestConfig): Promise<T> {
  return service.request({
    method: 'GET',
    ...config,
  })
}

export function post<T = any>(config: RequestConfig): Promise<T> {
  return service.request({
    method: 'POST',
    ...config,
  })
}

export function put<T = any>(config: RequestConfig): Promise<T> {
  return service.request({
    method: 'PUT',
    ...config,
  })
}

export function del<T = any>(config: RequestConfig): Promise<T> {
  return service.request({
    method: 'DELETE',
    ...config,
  })
}

export default service
