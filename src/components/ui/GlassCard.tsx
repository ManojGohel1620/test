import { alpha, Paper, type PaperProps } from '@mui/material'
import { motion } from 'framer-motion'
import type { SxProps, Theme } from '@mui/material/styles'

type GlassCardProps = PaperProps & {
  glow?: boolean
}

export function GlassCard({ glow, sx, children, ...rest }: GlassCardProps) {
  const baseSx: SxProps<Theme> = (theme) => ({
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 3,
    border: `1px solid ${alpha(theme.palette.divider, theme.palette.mode === 'dark' ? 0.35 : 0.5)}`,
    background:
      theme.palette.mode === 'dark'
        ? alpha(theme.palette.background.paper, 0.55)
        : alpha(theme.palette.background.paper, 0.72),
    backdropFilter: 'blur(18px)',
    WebkitBackdropFilter: 'blur(18px)',
    boxShadow:
      theme.palette.mode === 'dark'
        ? `0 18px 60px ${alpha('#000', 0.45)}`
        : `0 18px 50px ${alpha('#0f172a', 0.12)}`,
    ...(glow
      ? {
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: -1,
            borderRadius: 'inherit',
            padding: 1,
            background: `linear-gradient(120deg, ${alpha(theme.palette.primary.main, 0.55)}, ${alpha(
              theme.palette.secondary.main,
              0.45,
            )}, ${alpha(theme.palette.primary.main, 0.35)})`,
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            opacity: 0.55,
            pointerEvents: 'none',
          },
        }
      : {}),
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{ height: '100%' }}
    >
      <Paper
        elevation={0}
        sx={[baseSx, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])]}
        {...rest}
      >
        {children}
      </Paper>
    </motion.div>
  )
}
