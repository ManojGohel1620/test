import { yupResolver } from '@hookform/resolvers/yup'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  alpha,
  useTheme,
} from '@mui/material'
import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import type { Product } from '@/types/models'
import { productSchema } from '@/utils/schemas'

export type ProductFormValues = {
  title: string
  description: string
  price: number
  stock: number
  category: string
  brand?: string
  discountPercentage?: number
}

type ProductModalProps = {
  open: boolean
  mode: 'create' | 'edit'
  categories: string[]
  initial?: Product | null
  loading?: boolean
  onClose: () => void
  onSubmit: (values: ProductFormValues) => void
}

export function ProductModal({
  open,
  mode,
  categories,
  initial,
  loading,
  onClose,
  onSubmit,
}: ProductModalProps) {
  const theme = useTheme()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: yupResolver(productSchema) as Resolver<ProductFormValues>,
    defaultValues: {
      title: '',
      description: '',
      price: 0,
      stock: 0,
      category: '',
      brand: '',
      discountPercentage: 0,
    },
  })

  useEffect(() => {
    if (!open) return
    if (mode === 'edit' && initial) {
      reset({
        title: initial.title,
        description: initial.description,
        price: initial.price,
        stock: initial.stock,
        category: initial.category,
        brand: initial.brand ?? '',
        discountPercentage: initial.discountPercentage ?? 0,
      })
    } else {
      reset({
        title: '',
        description: '',
        price: 0,
        stock: 0,
        category: categories[0] ?? '',
        brand: '',
        discountPercentage: 0,
      })
    }
  }, [open, mode, initial, reset, categories])

  const categoryField =
    categories.length > 0 ? (
      <TextField
        select
        label="Category"
        fullWidth
        error={Boolean(errors.category)}
        helperText={errors.category?.message}
        {...register('category')}
      >
        {categories.map((c) => (
          <MenuItem key={c} value={c}>
            {c}
          </MenuItem>
        ))}
      </TextField>
    ) : (
      <TextField
        label="Category"
        fullWidth
        error={Boolean(errors.category)}
        helperText={errors.category?.message}
        {...register('category')}
      />
    )

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="md"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
            border: `1px solid ${alpha(theme.palette.divider, 0.35)}`,
            background:
              theme.palette.mode === 'dark'
                ? alpha(theme.palette.background.paper, 0.94)
                : alpha('#ffffff', 0.98),
            backdropFilter: 'blur(16px)',
          },
        },
      }}
    >
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <DialogTitle sx={{ fontWeight: 900 }}>
          {mode === 'create' ? 'Create product' : 'Update product'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            <TextField
              label="Title"
              fullWidth
              error={Boolean(errors.title)}
              helperText={errors.title?.message}
              {...register('title')}
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              minRows={3}
              error={Boolean(errors.description)}
              helperText={errors.description?.message}
              {...register('description')}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Price"
                type="number"
                fullWidth
                error={Boolean(errors.price)}
                helperText={errors.price?.message}
                {...register('price', { valueAsNumber: true })}
              />
              <TextField
                label="Stock"
                type="number"
                fullWidth
                error={Boolean(errors.stock)}
                helperText={errors.stock?.message}
                {...register('stock', { valueAsNumber: true })}
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Box sx={{ flex: 1 }}>{categoryField}</Box>
              <TextField label="Brand" fullWidth sx={{ flex: 1 }} {...register('brand')} />
            </Stack>
            <TextField
              label="Discount %"
              type="number"
              fullWidth
              {...register('discountPercentage', { valueAsNumber: true })}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="contained" disabled={loading} onClick={handleSubmit(onSubmit)}>
            {loading ? 'Saving…' : mode === 'create' ? 'Publish' : 'Save changes'}
          </Button>
        </DialogActions>
      </motion.div>
    </Dialog>
  )
}
