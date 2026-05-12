import {
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { motion } from 'framer-motion'
import { Edit3, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { fadeInUp, staggerContainer } from '@/animations/variants'
import { AnalyticsSection } from '@/components/products/AnalyticsSection'
import { ConfirmDeleteDialog } from '@/components/products/ConfirmDeleteDialog'
import { ProductModal, type ProductFormValues } from '@/components/products/ProductModal'
import { GlassCard } from '@/components/ui/GlassCard'
import { TableSkeletonRows } from '@/components/ui/SkeletonBlocks'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import {
  clearSelected,
  deleteProductThunk,
  loadCategories,
  loadProductsPage,
  createProductThunk,
  updateProductThunk,
  setCategory,
  setPage,
  setPageSize,
  setSorting,
  type SortKey,
  type SortOrder,
} from '@/redux/slices/productsSlice'
import type { Product } from '@/types/models'
import { formatCurrency } from '@/utils/format'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'

const DEFAULT_THUMBNAIL = 'https://cdn.dummyjson.com/product-images/1/thumbnail.jpg'

function CategoryChip({ label }: { label: string }) {
  return (
    <Chip
      size="small"
      label={label}
      sx={{
        fontWeight: 700,
        borderRadius: 999,
        backgroundColor: (t) => alpha(t.palette.primary.main, 0.12),
      }}
    />
  )
}

const Row = memo(function Row({
  product,
  busy,
  onEdit,
  onDelete,
}: {
  product: Product
  busy?: boolean
  onEdit: (p: Product) => void
  onDelete: (p: Product) => void
}) {
  const theme = useTheme()
  return (
    <TableRow
      hover
      sx={{
        opacity: busy ? 0.45 : 1,
        transition: 'opacity 160ms ease',
        '& td': { borderColor: alpha(theme.palette.divider, 0.35) },
      }}
    >
      <TableCell width={72}>
        <Box
          component="img"
          src={product.thumbnail}
          alt=""
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2,
            objectFit: 'cover',
            border: `1px solid ${alpha(theme.palette.divider, 0.35)}`,
          }}
        />
      </TableCell>
      <TableCell>
        <Typography sx={{ fontWeight: 800 }}>{product.title}</Typography>
        <Typography variant="caption" color="text.secondary">
          {product.brand ?? 'Unbranded'} • {product.category}
        </Typography>
      </TableCell>
      <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
        <CategoryChip label={product.category} />
      </TableCell>
      <TableCell sx={{ fontWeight: 700 }}>{formatCurrency(product.price)}</TableCell>
      <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>{product.stock}</TableCell>
      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
        <Button
          size="small"
          variant="outlined"
          startIcon={<Edit3 size={16} />}
          onClick={() => onEdit(product)}
          sx={{ mr: 1 }}
        >
          Edit
        </Button>
        <Button
          size="small"
          color="error"
          variant="contained"
          startIcon={<Trash2 size={16} />}
          onClick={() => onDelete(product)}
        >
          Delete
        </Button>
      </TableCell>
    </TableRow>
  )
})

export default function ProductsPage() {
  const theme = useTheme()
  const mdUp = useMediaQuery(theme.breakpoints.up('md'))
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  const {
    items,
    total,
    status,
    error,
    filters,
    categories,
    mutationStatus,
    pendingDeletionId,
  } = useAppSelector((s) => s.products)

  const token = useAppSelector((s) => s.auth.token)

  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create')
  const [active, setActive] = useState<Product | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)

  useEffect(() => {
    dispatch(loadCategories())
  }, [dispatch])

  useEffect(() => {
    dispatch(loadProductsPage())
  }, [
    dispatch,
    filters.page,
    filters.pageSize,
    filters.category,
    filters.sortBy,
    filters.order,
    filters.search,
  ])

  useEffect(() => {
    if (location.hash === '#analytics') {
      window.setTimeout(() => {
        document.getElementById('analytics')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 180)
    }
  }, [location.hash])

  const categoryOptions = useMemo(() => ['', ...categories], [categories])

  const onSortChange = (sortBy: SortKey, order: SortOrder) => {
    dispatch(setSorting({ sortBy, order }))
  }

  const openCreate = () => {
    setModalMode('create')
    setActive(null)
    dispatch(clearSelected())
    setModalOpen(true)
  }

  const openEdit = (product: Product) => {
    setModalMode('edit')
    setActive(product)
    setModalOpen(true)
  }

  const handleSave = async (values: ProductFormValues) => {
    try {
      if (modalMode === 'create') {
        await dispatch(
          createProductThunk({
            title: values.title,
            description: values.description,
            price: values.price,
            stock: values.stock,
            category: values.category,
            brand: values.brand,
            discountPercentage: values.discountPercentage,
            thumbnail: DEFAULT_THUMBNAIL,
          }),
        ).unwrap()
        toast.success('Product published to catalog')
      } else if (active) {
        await dispatch(
          updateProductThunk({
            id: active.id,
            body: {
              title: values.title,
              description: values.description,
              price: values.price,
              stock: values.stock,
              category: values.category,
              brand: values.brand,
              discountPercentage: values.discountPercentage,
            },
          }),
        ).unwrap()
        toast.success('Changes synchronized')
      }
      setModalOpen(false)
    } catch {
      toast.error('Unable to save product')
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await dispatch(deleteProductThunk(deleteTarget.id)).unwrap()
      toast.success('Product removed')
      setDeleteTarget(null)
    } catch {
      toast.error('Delete failed — please retry')
    }
  }

  const handleRefresh = useCallback(() => {
    dispatch(loadProductsPage())
  }, [dispatch])


  const loading = status === 'loading'
  const failed = status === 'failed'

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 2,
          alignItems: { xs: 'flex-start', md: 'center' },
          justifyContent: 'space-between',
        }}
      >
        <Box>
          {/* <Typography variant="overline" color="text.secondary">
            Catalog
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 900 }}>
            Product intelligence
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Live DummyJSON dataset with Redux Toolkit thunks, skeleton loaders, and resilient error
            surfaces.
          </Typography> */}
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 1 }}>
          {/* <Button
            variant="outlined"
            startIcon={<RefreshCw size={16} />}
            onClick={handleRefresh}
            disabled={loading}
          >
            Refresh
          </Button> */}
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={openCreate}>
            New product
          </Button>
        </Box>
      </Box>

      <AnalyticsSection
        items={items}
        totalCatalog={total}
        categoriesCount={categories.length}
        loading={loading && items.length === 0}
      />

      <motion.div variants={staggerContainer} initial="hidden" animate="visible">
        <motion.div variants={fadeInUp}>
          <GlassCard sx={{ p: { xs: 2, md: 2.5 } }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', lg: 'row' },
                gap: 2,
                alignItems: { xs: 'stretch', lg: 'center' },
                justifyContent: 'space-between',
                mb: 2,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  gap: 2,
                  width: '100%',
                }}
              >
                <FormControl size="small" sx={{ minWidth: 200 }}>
                  <InputLabel id="category-filter">Category</InputLabel>
                  <Select
                    labelId="category-filter"
                    label="Category"
                    value={filters.category}
                    onChange={(e) => dispatch(setCategory(String(e.target.value)))}
                  >
                    {categoryOptions.map((c) => (
                      <MenuItem key={c || 'all'} value={c}>
                        {c ? c : 'All categories'}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 200 }}>
                  <InputLabel id="sort-field">Sort by</InputLabel>
                  <Select
                    labelId="sort-field"
                    label="Sort by"
                    value={`${filters.sortBy}:${filters.order}`}
                    onChange={(e) => {
                      const [sortBy, order] = String(e.target.value).split(':') as [SortKey, SortOrder]
                      onSortChange(sortBy, order)
                    }}
                  >
                    <MenuItem value="title:asc">Title • A → Z</MenuItem>
                    <MenuItem value="title:desc">Title • Z → A</MenuItem>
                    <MenuItem value="price:asc">Price • Lowest</MenuItem>
                    <MenuItem value="price:desc">Price • Highest</MenuItem>
                    <MenuItem value="stock:asc">Stock • Lowest</MenuItem>
                    <MenuItem value="stock:desc">Stock • Highest</MenuItem>
                    <MenuItem value="rating:desc">Rating • Best</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Typography variant="caption" color="text.secondary">
                JWT session {token ? 'active' : 'missing'} • Page {filters.page + 1} /{' '}
                {Math.max(1, Math.ceil(total / filters.pageSize))}
              </Typography>
            </Box>

            {failed ? (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 800 }} gutterBottom>
                  We couldn&apos;t reach the catalog
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {error}
                </Typography>
                <Button variant="contained" onClick={handleRefresh}>
                  Retry request
                </Button>
              </Box>
            ) : loading ? (
              <TableSkeletonRows rows={mdUp ? 8 : 5} />
            ) : items.length === 0 ? (
              <Box sx={{ py: 8, textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  No products match this lens
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Adjust filters or publish a new SKU to populate this workspace.
                </Typography>
                <Button sx={{ mt: 2 }} variant="contained" onClick={openCreate}>
                  Create product
                </Button>
              </Box>
            ) : mdUp ? (
              <TableContainer
                sx={{
                  maxHeight: 560,
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.divider, 0.35)}`,
                }}
              >
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell />
                      <TableCell>Product</TableCell>
                      <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                        Segment
                      </TableCell>
                      <TableCell>Price</TableCell>
                      <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Stock</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {items.map((p) => (
                      <Row
                        key={p.id}
                        product={p}
                        busy={mutationStatus === 'loading' && pendingDeletionId === p.id}
                        onEdit={openEdit}
                        onDelete={(prod) => setDeleteTarget(prod)}
                      />
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {items.map((p) => (
                  <GlassCard key={p.id} sx={{ p: 2 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1.5 }}>
                        <Box
                          component="img"
                          src={p.thumbnail}
                          alt=""
                          sx={{ width: 48, height: 48, borderRadius: 2, objectFit: 'cover' }}
                        />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 900 }}>{p.title}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {p.category} • stock {p.stock}
                          </Typography>
                        </Box>
                        <Typography sx={{ fontWeight: 900 }}>{formatCurrency(p.price)}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', gap: 1 }}>
                        <Button size="small" variant="outlined" onClick={() => openEdit(p)}>
                          Edit
                        </Button>
                        <Button size="small" color="error" variant="contained" onClick={() => setDeleteTarget(p)}>
                          Delete
                        </Button>
                      </Box>
                    </Box>
                  </GlassCard>
                ))}
              </Box>
            )}

            <TablePagination
              component="div"
              rowsPerPageOptions={[5, 10, 20, 50]}
              count={total}
              rowsPerPage={filters.pageSize}
              page={filters.page}
              onPageChange={(_, page) => dispatch(setPage(page))}
              onRowsPerPageChange={(e) => dispatch(setPageSize(Number(e.target.value)))}
              sx={{ mt: 2 }}
            />
          </GlassCard>
        </motion.div>
      </motion.div>

      <ProductModal
        open={modalOpen}
        mode={modalMode}
        categories={categories}
        initial={modalMode === 'edit' ? active : null}
        loading={mutationStatus === 'loading'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
      />

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        title="Remove product?"
        description="This issues a DELETE to DummyJSON and syncs Redux state. This action cannot be undone in the demo dataset."
        loading={mutationStatus === 'loading'}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </Box>
  )
}
