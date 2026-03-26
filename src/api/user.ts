import { get, post, put, del } from './request'

export interface User {
  id: number
  username: string
  nickname: string
  deptName: string
  roles: string[]
  phonenumber: string
  status: number
  avatar: string
  createTime: string
}

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface PageParams {
  page?: number
  pageSize?: number
  [key: string]: any
}

export const userApi = {
  list: (params: PageParams) => get<PageResult<User>>({ url: '/user/list', params }),
  detail: (id: number) => get<User>({ url: `/user/${id}` }),
  add: (data: Partial<User>) => post({ url: '/user', data }),
  update: (data: Partial<User>) => put({ url: '/user', data }),
  delete: (id: number) => del({ url: `/user/${id}` }),
  batchDelete: (ids: number[]) => del({ url: '/user/batch', data: { ids } }),
  resetPwd: (id: number, password: string) => put({ url: `/user/${id}/password`, data: { password } }),
  assignRoles: (id: number, roles: string[]) => put({ url: `/user/${id}/roles`, data: { roles } }),
  changeStatus: (id: number, status: number) => put({ url: `/user/${id}/status`, data: { status } }),
}

export const loginApi = {
  login: (data: { username: string; password: string }) => post<{ token: string; userInfo: User }>({ url: '/login', data }),
  logout: () => post({ url: '/logout' }),
  getUserInfo: () => get<User>({ url: '/user/info' }),
}
