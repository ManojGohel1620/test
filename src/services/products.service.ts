import { ENDPOINTS } from '@/constants/api'
import type { Product, ProductsListResponse } from '@/types/models'
import { http } from '@/services/http-client'

type CategoryApiItem =
  | string
  | {
      slug?: string
      name?: string
      url?: string
    }

export type FetchProductsParams = {
  limit?: number
  skip?: number
  q?: string
  category?: string
  sortBy?: keyof Product | 'title' | 'price' | 'stock' | 'rating'
  order?: 'asc' | 'desc'
}

export async function fetchProducts(params: FetchProductsParams): Promise<ProductsListResponse> {
  const limit = params.limit ?? 10
  const skip = params.skip ?? 0
  const sortBy = params.sortBy
  const order = params.order

  if (params.category) {
    const { data } = await http.get<ProductsListResponse>(
      ENDPOINTS.products.categoryList(params.category),
      {
        params: { limit, skip, sortBy, order },
      },
    )
    return data
  }

  const { data } = await http.get<ProductsListResponse>(ENDPOINTS.products.list, {
    params: {
      limit,
      skip,
      sortBy,
      order,
    },
  })
  return data
}

export async function searchProducts(
  q: string,
  params: Omit<FetchProductsParams, 'q' | 'category'> = {},
): Promise<ProductsListResponse> {
  const { data } = await http.get<ProductsListResponse>(ENDPOINTS.products.search, {
    params: {
      q,
      limit: params.limit ?? 10,
      skip: params.skip ?? 0,
      sortBy: params.sortBy,
      order: params.order,
    },
  })
  return data
}

export async function fetchProduct(id: number): Promise<Product> {
  const { data } = await http.get<Product>(ENDPOINTS.products.byId(id))
  return data
}

export async function fetchCategories(): Promise<string[]> {
  const { data } = await http.get<CategoryApiItem[]>(ENDPOINTS.products.categories)

  // DummyJSON can return either string[] or object[] ({slug,name,url}) by version.
  const normalized = data
    .map((item) => {
      if (typeof item === 'string') return item
      return item.slug ?? item.name ?? ''
    })
    .filter((value): value is string => Boolean(value))

  return Array.from(new Set(normalized))
}

export type ProductPayload = {
  title: string
  description: string
  price: number
  stock: number
  category: string
  brand?: string
  discountPercentage?: number
  thumbnail?: string
}

export async function createProduct(body: ProductPayload): Promise<Product> {
  const { data } = await http.post<Product>(ENDPOINTS.products.add, body)
  return data
}

export async function updateProduct(id: number, body: Partial<ProductPayload>): Promise<Product> {
  const { data } = await http.put<Product>(ENDPOINTS.products.byId(id), body)
  return data
}

export async function deleteProduct(id: number): Promise<Product> {
  const { data } = await http.delete<Product>(ENDPOINTS.products.byId(id))
  return data
}
