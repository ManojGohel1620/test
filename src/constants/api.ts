export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'https://dummyjson.com'

export const ENDPOINTS = {
  auth: {
    login: '/auth/login',
    me: '/auth/me',
    refresh: '/auth/refresh',
  },
  users: {
    add: '/users/add',
  },
  products: {
    list: '/products',
    search: '/products/search',
    byId: (id: number) => `/products/${id}`,
    add: '/products/add',
    categories: '/products/categories',
    categoryList: (slug: string) => `/products/category/${slug}`,
  },
} as const
