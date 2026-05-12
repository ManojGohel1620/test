import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  alpha,
  useTheme,
} from '@mui/material'
import { motion } from 'framer-motion'

type ConfirmDeleteDialogProps = {
  open: boolean
  title: string
  description: string
  loading?: boolean
  onClose: () => void
  onConfirm: () => void
}

export function ConfirmDeleteDialog({
  open,
  title,
  description,
  loading,
  onClose,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  const theme = useTheme()

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
            border: `1px solid ${alpha(theme.palette.divider, 0.35)}`,
            background:
              theme.palette.mode === 'dark'
                ? alpha(theme.palette.background.paper, 0.92)
                : alpha('#ffffff', 0.96),
            backdropFilter: 'blur(14px)',
            overflow: 'hidden',
          },
        },
      }}
    >
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <DialogTitle sx={{ fontWeight: 900 }}>{title}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button color="error" variant="contained" disabled={loading} onClick={onConfirm}>
            {loading ? 'Removing…' : 'Delete'}
          </Button>
        </DialogActions>
      </motion.div>
    </Dialog>
  )
}
