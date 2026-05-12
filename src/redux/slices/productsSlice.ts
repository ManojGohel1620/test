import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import {
  createProduct,
  deleteProduct,
  fetchCategories,
  fetchProduct,
  fetchProducts,
  searchProducts,
  updateProduct,
  type ProductPayload,
} from '@/services/products.service'
import { getErrorMessage } from '@/utils/error'
import type { Product } from '@/types/models'

export type SortKey = 'title' | 'price' | 'stock' | 'rating'
export type SortOrder = 'asc' | 'desc'

export type ProductsFilterState = {
  search: string
  category: string
  sortBy: SortKey
  order: SortOrder
  page: number
  pageSize: number
}

type ProductsState = {
  items: Product[]
  selected: Product | null
  categories: string[]
  total: number
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  mutationStatus: 'idle' | 'loading'
  error: string | null
  filters: ProductsFilterState
  pendingDeletionId: number | null
}

const initialFilters: ProductsFilterState = {
  search: '',
  category: '',
  sortBy: 'title',
  order: 'asc',
  page: 0,
  pageSize: 10,
}

const initialState: ProductsState = {
  items: [],
  selected: null,
  categories: [],
  total: 0,
  status: 'idle',
  mutationStatus: 'idle',
  error: null,
  filters: initialFilters,
  pendingDeletionId: null,
}

function skipFromPage(page: number, pageSize: number): number {
  return page * pageSize
}

export const loadProductsPage = createAsyncThunk(
  'products/loadPage',
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as { products: ProductsState }
    const { filters } = state.products
    const skip = skipFromPage(filters.page, filters.pageSize)
    try {
      if (filters.search.trim()) {
        return await searchProducts(filters.search.trim(), {
          limit: filters.pageSize,
          skip,
          sortBy: filters.sortBy,
          order: filters.order,
        })
      }
      return await fetchProducts({
        limit: filters.pageSize,
        skip,
        category: filters.category || undefined,
        sortBy: filters.sortBy,
        order: filters.order,
      })
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Unable to load products'))
    }
  },
)

export const loadCategories = createAsyncThunk('products/loadCategories', async (_, { rejectWithValue }) => {
  try {
    return await fetchCategories()
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error, 'Unable to load categories'))
  }
})

export const loadProductById = createAsyncThunk(
  'products/loadOne',
  async (id: number, { rejectWithValue }) => {
    try {
      return await fetchProduct(id)
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Product not found'))
    }
  },
)

export const createProductThunk = createAsyncThunk(
  'products/create',
  async (payload: ProductPayload, { rejectWithValue }) => {
    try {
      return await createProduct(payload)
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Create failed'))
    }
  },
)

export const updateProductThunk = createAsyncThunk(
  'products/update',
  async (
    { id, body }: { id: number; body: Partial<ProductPayload> },
    { rejectWithValue },
  ) => {
    try {
      return await updateProduct(id, body)
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Update failed'))
    }
  },
)

export const deleteProductThunk = createAsyncThunk(
  'products/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      return await deleteProduct(id)
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Delete failed'))
    }
  },
)

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSearch(state, action: PayloadAction<string>) {
      state.filters.search = action.payload
      state.filters.page = 0
    },
    setCategory(state, action: PayloadAction<string>) {
      state.filters.category = action.payload
      state.filters.page = 0
    },
    setSorting(state, action: PayloadAction<{ sortBy: SortKey; order: SortOrder }>) {
      state.filters.sortBy = action.payload.sortBy
      state.filters.order = action.payload.order
      state.filters.page = 0
    },
    setPage(state, action: PayloadAction<number>) {
      state.filters.page = action.payload
    },
    setPageSize(state, action: PayloadAction<number>) {
      state.filters.pageSize = action.payload
      state.filters.page = 0
    },
    clearSelected(state) {
      state.selected = null
    },
    resetFilters(state) {
      state.filters = { ...initialFilters }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadProductsPage.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadProductsPage.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload.products
        state.total = action.payload.total
      })
      .addCase(loadProductsPage.rejected, (state, action) => {
        state.status = 'failed'
        state.error = (action.payload as string) ?? 'Failed to load products'
      })
      .addCase(loadCategories.fulfilled, (state, action) => {
        state.categories = action.payload
      })
      .addCase(loadProductById.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(loadProductById.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.selected = action.payload
      })
      .addCase(loadProductById.rejected, (state, action) => {
        state.status = 'failed'
        state.error = (action.payload as string) ?? 'Not found'
      })
      .addCase(createProductThunk.pending, (state) => {
        state.mutationStatus = 'loading'
      })
      .addCase(createProductThunk.fulfilled, (state, action) => {
        state.mutationStatus = 'idle'
        state.items = [action.payload, ...state.items]
        state.total += 1
      })
      .addCase(createProductThunk.rejected, (state) => {
        state.mutationStatus = 'idle'
      })
      .addCase(updateProductThunk.pending, (state) => {
        state.mutationStatus = 'loading'
      })
      .addCase(updateProductThunk.fulfilled, (state, action) => {
        state.mutationStatus = 'idle'
        state.items = state.items.map((p) => (p.id === action.payload.id ? action.payload : p))
        if (state.selected?.id === action.payload.id) {
          state.selected = action.payload
        }
      })
      .addCase(updateProductThunk.rejected, (state) => {
        state.mutationStatus = 'idle'
      })
      .addCase(deleteProductThunk.pending, (state, action) => {
        state.mutationStatus = 'loading'
        state.pendingDeletionId = action.meta.arg
      })
      .addCase(deleteProductThunk.fulfilled, (state, action) => {
        state.mutationStatus = 'idle'
        state.pendingDeletionId = null
        state.items = state.items.filter((p) => p.id !== action.payload.id)
        state.total = Math.max(0, state.total - 1)
      })
      .addCase(deleteProductThunk.rejected, (state, action) => {
        state.mutationStatus = 'idle'
        state.pendingDeletionId = null
        state.error = (action.payload as string) ?? 'Delete failed'
      })
  },
})

export const {
  setSearch,
  setCategory,
  setSorting,
  setPage,
  setPageSize,
  clearSelected,
  resetFilters,
} = productsSlice.actions

export default productsSlice.reducer
