export type AuthUser = {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  gender?: string
  image?: string
}

export type Product = {
  id: number
  title: string
  description: string
  price: number
  discountPercentage: number
  rating: number
  stock: number
  brand?: string
  category: string
  thumbnail: string
  images: string[]
}

export type ProductsListResponse = {
  products: Product[]
  total: number
  skip: number
  limit: number
}

export type LoginPayload = {
  username: string
  password: string
  expiresInMins?: number
}

export type RegisterPayload = {
  firstName: string
  lastName: string
  username: string
  password: string
  email: string
}
