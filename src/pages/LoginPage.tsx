import { yupResolver } from '@hookform/resolvers/yup'
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material'
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Eye, EyeOff, Lock, Sparkles, User, ShieldCheck, Zap, Star, ArrowRight } from 'lucide-react'
import { useEffect, useState, useRef, useCallback } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { GlassCard } from '@/components/ui/GlassCard'
import { ROUTES } from '@/constants/routes'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { loginUser } from '@/redux/slices/authSlice'
import { loginSchema } from '@/utils/schemas'

// ─── Types ─────────────────────────────────────────────────────────────────────

type FormValues = {
  username: string
  password: string
  remember?: boolean
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const BLOB_COLORS = [
  { primary: '#6366f1', secondary: '#8b5cf6' },
  { primary: '#22d3ee', secondary: '#06b6d4' },
  { primary: '#f472b6', secondary: '#ec4899' },
  { primary: '#34d399', secondary: '#10b981' },
]

// ─── Animation Variants ────────────────────────────────────────────────────────

const springConfig = { type: 'spring', stiffness: 400, damping: 28 } as const

const pageVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
  },
}

const slideUpVariants = {
  hidden: { opacity: 0, y: 32, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 320, damping: 26 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 48, scale: 0.94, rotateX: 8 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotateX: 0,
    transition: { type: 'spring', stiffness: 260, damping: 24, delay: 0.25 },
  },
}

const wobbleVariants = {
  idle: { rotate: 0, scale: 1 },
  hover: {
    rotate: [0, -4, 4, -3, 3, 0],
    scale: [1, 1.06, 1.06, 1.06, 1.06, 1],
    transition: { duration: 0.55, ease: 'easeInOut' },
  },
}

const bounceVariants = {
  animate: {
    y: [0, -10, 0],
    transition: { duration: 2.4, repeat: Infinity, ease: [0.45, 0, 0.55, 1] },
  },
}

const spinVariants = {
  animate: {
    rotate: 360,
    transition: { duration: 18, repeat: Infinity, ease: 'linear' },
  },
}

const pulseRingVariants = {
  animate: {
    scale: [1, 1.6, 1.6],
    opacity: [0.7, 0, 0],
    transition: { duration: 2, repeat: Infinity, ease: 'easeOut' },
  },
}

const starPopVariants = {
  hidden: { scale: 0, opacity: 0, rotate: -30 },
  visible: (i: number) => ({
    scale: 1,
    opacity: 1,
    rotate: 0,
    transition: { type: 'spring', stiffness: 500, damping: 18, delay: 0.6 + i * 0.12 },
  }),
  float: (i: number) => ({
    y: [0, -8 - i * 2, 0],
    rotate: [0, 12 - i * 4, 0],
    transition: { duration: 2.8 + i * 0.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 },
  }),
}

const blobVariants = {
  animate: (i: number) => ({
    scale: [1, 1.18, 0.96, 1.12, 1],
    x: [0, 18 * (i % 2 === 0 ? 1 : -1), -12, 8, 0],
    y: [0, -14, 10, -6, 0],
    borderRadius: [
      '60% 40% 55% 45% / 50% 60% 40% 50%',
      '45% 55% 40% 60% / 60% 40% 55% 45%',
      '55% 45% 60% 40% / 45% 55% 50% 50%',
      '50% 50% 45% 55% / 55% 45% 60% 40%',
      '60% 40% 55% 45% / 50% 60% 40% 50%',
    ],
    transition: {
      duration: 9 + i * 1.5,
      repeat: Infinity,
      ease: 'easeInOut',
      delay: i * 0.8,
    },
  }),
}

const characterVariants = {
  idle: {
    y: [0, -6, 0],
    transition: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
  },
  typing: {
    y: [0, -2, 0],
    transition: { duration: 0.4, repeat: Infinity, ease: 'easeInOut' },
  },
  success: {
    scale: [1, 1.25, 0.9, 1.1, 1],
    rotate: [0, -8, 8, -4, 0],
    transition: { duration: 0.7, ease: 'easeInOut' },
  },
}

const eyeBlinkVariants = {
  open: { scaleY: 1 },
  blink: {
    scaleY: [1, 0.08, 1],
    transition: { duration: 0.18, times: [0, 0.5, 1] },
  },
}

const dotLoadingVariants = {
  animate: (i: number) => ({
    y: [-4, 4, -4],
    opacity: [0.4, 1, 0.4],
    scale: [0.8, 1.2, 0.8],
    transition: { duration: 0.75, delay: i * 0.18, repeat: Infinity, ease: 'easeInOut' },
  }),
}

const fieldFocusVariants = {
  rest: { borderColor: 'transparent', scale: 1 },
  focus: {
    scale: 1.012,
    transition: { type: 'spring', stiffness: 500, damping: 30 },
  },
} as const

// ─── Cartoon mascot / character ────────────────────────────────────────────────

function CartoonCharacter({ isTyping, isSuccess }: { isTyping: boolean; isSuccess: boolean }) {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  // auto-blink every 4 s
  const [blink, setBlink] = useState(false)
  useEffect(() => {
    const id = setInterval(() => {
      setBlink(true)
      setTimeout(() => setBlink(false), 200)
    }, 4000)
    return () => clearInterval(id)
  }, [])

  const faceColor = isDark ? '#1e1b4b' : '#eef2ff'
  const strokeColor = isDark ? '#6366f1' : '#4f46e5'
  const accentColor = theme.palette.primary.main
  const cheekColor = '#f9a8d4'

  return (
    <motion.div
      animate={isSuccess ? 'success' : 'idle'}
      variants={characterVariants}
      style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
    ></motion.div>
  )
}

// ─── Floating Star ─────────────────────────────────────────────────────────────

function FloatingStar({ index, color }: { index: number; color: string }) {
  const sizes = [14, 10, 18, 12, 16]
  const size = sizes[index % sizes.length]
  return (
    <motion.div
      custom={index}
      variants={starPopVariants}
      initial="hidden"
      animate={['visible', 'float']}
    >
      <Star
        size={size}
        fill={color}
        stroke={color}
        style={{ filter: `drop-shadow(0 2px 6px ${color}80)` }}
      />
    </motion.div>
  )
}

// ─── Animated Blob ─────────────────────────────────────────────────────────────

function AnimatedBlob({
  colors,
  size,
  style,
  index,
}: {
  colors: { primary: string; secondary: string }
  size: number
  style?: React.CSSProperties
  index: number
}) {
  return (
    <motion.div
      custom={index}
      variants={blobVariants}
      animate="animate"
      style={{
        position: 'absolute',
        width: size,
        height: size,
        background: `radial-gradient(circle at 35% 35%, ${colors.primary}, ${colors.secondary})`,
        filter: 'blur(1px)',
        opacity: 0.75,
        pointerEvents: 'none',
        ...style,
      }}
    />
  )
}

// ─── Animated Particle ─────────────────────────────────────────────────────────

function Particle({
  x,
  y,
  color,
  size,
  delay,
}: {
  x: string
  y: string
  color: string
  size: number
  delay: number
}) {
  return (
    <motion.div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        pointerEvents: 'none',
      }}
      animate={{
        y: [-10, 10, -10],
        x: [-5, 5, -5],
        opacity: [0.25, 0.75, 0.25],
        scale: [0.85, 1.15, 0.85],
      }}
      transition={{ duration: 3.5 + delay, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  )
}

// ─── Feature Pill ──────────────────────────────────────────────────────────────

function FeaturePill({
  icon: Icon,
  label,
  color,
  delay,
}: {
  icon: React.ElementType
  label: string
  color: string
  delay: number
}) {
  const theme = useTheme()
  return (
    <motion.div
      initial={{ opacity: 0, x: -28, scale: 0.88 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 340, damping: 24, delay }}
      whileHover={{ scale: 1.04, x: 4, transition: { duration: 0.2 } }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2,
          py: 1.25,
          borderRadius: 99,
          backdropFilter: 'blur(14px)',
          background: alpha(
            theme.palette.background.paper,
            theme.palette.mode === 'dark' ? 0.25 : 0.6,
          ),
          border: `1.5px solid ${alpha(color, 0.28)}`,
          boxShadow: `0 4px 18px ${alpha(color, 0.14)}, inset 0 1px 0 ${alpha('#fff', 0.12)}`,
          width: 'fit-content',
          cursor: 'default',
        }}
      >
        <Box
          sx={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${color}, ${alpha(color, 0.7)})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: `0 2px 8px ${alpha(color, 0.4)}`,
          }}
        >
          <Icon size={14} color="#fff" strokeWidth={2.5} />
        </Box>
        <Typography
          variant="body2"
          sx={{ fontWeight: 700, fontSize: '0.78rem', letterSpacing: '-0.01em' }}
        >
          {label}
        </Typography>
      </Box>
    </motion.div>
  )
}

// ─── Cursor Follower (left panel only) ────────────────────────────────────────

function CursorFollower({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>
}) {
  const theme = useTheme()
  const x = useMotionValue(200)
  const y = useMotionValue(200)
  const springX = useSpring(x, { stiffness: 80, damping: 20 })
  const springY = useSpring(y, { stiffness: 80, damping: 20 })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const handler = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      x.set(e.clientX - rect.left)
      y.set(e.clientY - rect.top)
    }
    el.addEventListener('mousemove', handler)
    return () => el.removeEventListener('mousemove', handler)
  }, [containerRef, x, y])

  return (
    <motion.div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        x: springX,
        y: springY,
        translateX: '-50%',
        translateY: '-50%',
        width: 280,
        height: 280,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${alpha(theme.palette.primary.main, 0.18)}, transparent 70%)`,
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  )
}

// ─── Animated Grid ─────────────────────────────────────────────────────────────

function AnimatedGrid({ isDark }: { isDark: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.5, delay: 0.4 }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}
    >
      <svg width="100%" height="100%" style={{ opacity: isDark ? 0.06 : 0.055 }}>
        <defs>
          <pattern id="cartoonGrid" width="52" height="52" patternUnits="userSpaceOnUse">
            <path d="M52 0L0 0 0 52" fill="none" stroke="currentColor" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="url(#cartoonGrid)"
          color={isDark ? '#fff' : '#6366f1'}
        />
      </svg>
    </motion.div>
  )
}

// ─── Left Panel ────────────────────────────────────────────────────────────────

function LeftPanel() {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const containerRef = useRef<HTMLDivElement>(null)

  const stars = [
    { color: '#fbbf24' },
    { color: '#f472b6' },
    { color: '#34d399' },
    { color: '#818cf8' },
    { color: '#fb923c' },
  ]

  const starPositions = [
    { top: '18%', left: '14%' },
    { top: '28%', right: '12%' },
    { top: '58%', left: '10%' },
    { bottom: '22%', right: '18%' },
    { bottom: '32%', left: '28%' },
  ]

  const particles = [
    { x: '20%', y: '35%', color: alpha(theme.palette.primary.main, 0.55), size: 7, delay: 0 },
    { x: '72%', y: '18%', color: alpha(theme.palette.secondary.main, 0.5), size: 5, delay: 0.8 },
    { x: '60%', y: '65%', color: alpha('#34d399', 0.6), size: 8, delay: 0.4 },
    { x: '15%', y: '70%', color: alpha('#f472b6', 0.55), size: 6, delay: 1.2 },
    { x: '82%', y: '75%', color: alpha(theme.palette.primary.light, 0.5), size: 5, delay: 0.6 },
    { x: '45%', y: '10%', color: alpha('#fbbf24', 0.65), size: 7, delay: 1.5 },
  ]

  return (
    <Box
      ref={containerRef}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        justifyContent: 'space-between',
        p: 6,
        background: isDark
          ? `radial-gradient(ellipse 110% 70% at 25% 15%, ${alpha('#6366f1', 0.55)} 0%, transparent 55%),
             radial-gradient(ellipse 80% 60% at 80% 35%, ${alpha('#22d3ee', 0.38)} 0%, transparent 55%),
             radial-gradient(ellipse 60% 50% at 50% 85%, ${alpha('#f472b6', 0.22)} 0%, transparent 55%),
             #04050f`
          : `radial-gradient(ellipse 110% 70% at 20% 10%, ${alpha('#818cf8', 0.42)} 0%, transparent 55%),
             radial-gradient(ellipse 80% 60% at 85% 30%, ${alpha('#22d3ee', 0.28)} 0%, transparent 55%),
             radial-gradient(ellipse 60% 50% at 50% 88%, ${alpha('#f9a8d4', 0.25)} 0%, transparent 55%),
             #eef2ff`,
      }}
    >
      <AnimatedGrid isDark={isDark} />
      <CursorFollower containerRef={containerRef} />

      {/* Particles */}
      {particles.map((p, i) => (
        <Particle key={i} {...p} />
      ))}

      {/* Animated Blobs */}
      <AnimatedBlob
        colors={BLOB_COLORS[0]}
        size={320}
        index={0}
        style={{ bottom: -110, right: -90, opacity: isDark ? 0.55 : 0.38 }}
      />
      <AnimatedBlob
        colors={BLOB_COLORS[1]}
        size={200}
        index={1}
        style={{ top: -60, right: 40, opacity: isDark ? 0.4 : 0.28 }}
      />
      <AnimatedBlob
        colors={BLOB_COLORS[2]}
        size={160}
        index={2}
        style={{ bottom: 80, left: -50, opacity: isDark ? 0.38 : 0.25 }}
      />

      {/* Floating Stars */}
      {starPositions.map((pos, i) => (
        <Box key={i} sx={{ position: 'absolute', zIndex: 1, ...pos }}>
          <FloatingStar index={i} color={stars[i].color} />
        </Box>
      ))}

      {/* Spinning ring */}
      <motion.div
        variants={spinVariants}
        animate="animate"
        style={{
          position: 'absolute',
          bottom: -60,
          right: -60,
          width: 300,
          height: 300,
          borderRadius: '50%',
          border: `2.5px dashed ${alpha(theme.palette.primary.main, 0.35)}`,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        style={{
          position: 'absolute',
          bottom: -30,
          right: -30,
          width: 220,
          height: 220,
          borderRadius: '50%',
          border: `2px dashed ${alpha(theme.palette.secondary.main, 0.28)}`,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* Brand */}
      <motion.div
        initial={{ opacity: 0, y: -22, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        style={{ position: 'relative', zIndex: 2 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <motion.div variants={wobbleVariants} initial="idle" whileHover="hover">
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.55)}, inset 0 1px 0 ${alpha('#fff', 0.25)}`,
              }}
            >
              <Sparkles size={22} color="#fff" strokeWidth={2} />
            </Box>
          </motion.div>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 900,
              letterSpacing: '-0.03em',
              color: isDark ? '#fff' : 'text.primary',
            }}
          >
            ProductHub
          </Typography>
        </Box>
      </motion.div>

      {/* Mascot + headline */}
      <Box sx={{ position: 'relative', zIndex: 2 }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20, delay: 0.5 }}
          style={{ marginBottom: 24 }}
        >
          <CartoonCharacter isTyping={false} isSuccess={false} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.7 }}
        ></motion.div>
      </Box>
    </Box>
  )
}

// ─── Animated text field ────────────────────────────────────────────────────────

function AnimatedTextField({
  focusKey,
  activeFocus,
  onFocusChange,
  children,
}: {
  focusKey: string
  activeFocus: string | null
  onFocusChange: (key: string | null) => void
  children: (focused: boolean) => React.ReactNode
}) {
  const isFocused = activeFocus === focusKey
  return (
    <motion.div
      variants={fieldFocusVariants}
      animate={isFocused ? 'focus' : 'rest'}
      onFocus={() => onFocusChange(focusKey)}
      onBlur={() => onFocusChange(null)}
      style={{ width: '100%' }}
    >
      {children(isFocused)}
    </motion.div>
  )
}

// ─── Main Component ─────────────────────────────────────────────────────────────

export default function LoginPage() {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? ROUTES.products
  const token = useAppSelector((s) => s.auth.token)

  const [show, setShow] = useState(false)
  const [activeFocus, setActiveFocus] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)

  const isTyping = activeFocus !== null

  useEffect(() => {
    if (token) navigate(from, { replace: true })
  }, [token, navigate, from])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: yupResolver(loginSchema) as Resolver<FormValues>,
    defaultValues: { username: '', password: '', remember: true },
  })

  const onSubmit = async (values: FormValues) => {
    const remember = values.remember !== false
    const result = await dispatch(
      loginUser({
        username: values.username,
        password: values.password,
        expiresInMins: remember ? 4320 : 180,
      }),
    )
    if (loginUser.fulfilled.match(result)) {
      setIsSuccess(true)
      toast.success('Welcome back — your products are ready! 🎉')
      setTimeout(() => navigate(from, { replace: true }), 600)
    } else {
      toast.error(String(result.payload ?? 'Unable to sign in'))
    }
  }

  // Shared input sx
  const inputSx = useCallback(
    (key: string) => ({
      '& .MuiOutlinedInput-root': {
        borderRadius: 2.5,
        transition: 'box-shadow 0.3s ease, background 0.3s ease',
        background: isDark ? alpha('#fff', 0.04) : alpha('#fff', 0.72),
        backdropFilter: 'blur(8px)',
        ...(activeFocus === key && {
          boxShadow: `0 0 0 3.5px ${alpha(theme.palette.primary.main, 0.22)}, 0 4px 18px ${alpha(theme.palette.primary.main, 0.12)}`,
          background: isDark ? alpha('#fff', 0.07) : '#fff',
        }),
        '&:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: alpha(theme.palette.primary.main, 0.5),
        },
      },
      '& .MuiInputLabel-root.Mui-focused': {
        color: theme.palette.primary.main,
      },
    }),
    [activeFocus, isDark, theme],
  )

  return (
    <Box sx={{ display: 'contents' }}>
      {/* ── Left decorative panel ── */}
      <LeftPanel />

      {/* ── Right form panel ── */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 2.5, md: 6 },
          position: 'relative',
          overflow: 'hidden',
          background: isDark
            ? `radial-gradient(ellipse 80% 60% at 80% 20%, ${alpha('#6366f1', 0.1)} 0%, transparent 60%), ${theme.palette.background.default}`
            : `radial-gradient(ellipse 80% 60% at 80% 20%, ${alpha('#818cf8', 0.1)} 0%, transparent 60%), ${theme.palette.background.default}`,
        }}
      >
        {/* Subtle bg blobs */}
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.12, 0.22, 0.12] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            top: '15%',
            right: '-8%',
            width: 360,
            height: 360,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${alpha(theme.palette.primary.main, 0.45)}, transparent 70%)`,
            pointerEvents: 'none',
          }}
        />
        <motion.div
          animate={{ scale: [1, 1.09, 1], opacity: [0.08, 0.16, 0.08] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 2.5 }}
          style={{
            position: 'absolute',
            bottom: '8%',
            left: '-6%',
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${alpha(theme.palette.secondary.main, 0.4)}, transparent 70%)`,
            pointerEvents: 'none',
          }}
        />

        <Box sx={{ width: '100%', maxWidth: 460, position: 'relative', zIndex: 1 }}>
          {/* ── Mascot (mobile only) ── */}
          <Box sx={{ display: { xs: 'flex', md: 'none' }, justifyContent: 'center', mb: 2 }}>
            <CartoonCharacter isTyping={isTyping} isSuccess={isSuccess} />
          </Box>

          {/* ── Header ── */}
          <motion.div variants={pageVariants} initial="hidden" animate="visible">
            <motion.div variants={slideUpVariants}>
              {/* Badge */}
              <motion.div
                whileHover={{ scale: 1.04 }}
                style={{ display: 'inline-flex', marginBottom: 10 }}
              >
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    px: 1.5,
                    py: 0.55,
                    borderRadius: 99,
                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.14)}, ${alpha(theme.palette.secondary.main, 0.1)})`,
                    border: `1.5px solid ${alpha(theme.palette.primary.main, 0.28)}`,
                    boxShadow: `0 2px 10px ${alpha(theme.palette.primary.main, 0.12)}`,
                  }}
                >
                  {/* Pulse dot */}
                  <Box sx={{ position: 'relative', width: 8, height: 8 }}>
                    <motion.div
                      variants={pulseRingVariants}
                      animate="animate"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: '50%',
                        background: theme.palette.primary.main,
                      }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: '50%',
                        background: theme.palette.primary.main,
                      }}
                    />
                  </Box>
                  <ShieldCheck size={13} color={theme.palette.primary.main} strokeWidth={2.5} />
                  <Typography
                    sx={{
                      color: theme.palette.primary.main,
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      letterSpacing: '0.04em',
                      textTransform: 'uppercase',
                    }}
                  >
                    Secure access
                  </Typography>
                </Box>
              </motion.div>
            </motion.div>

            <motion.div variants={slideUpVariants}>
              <Typography
                variant="h4"
                sx={{ fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.18, mb: 0.6 }}
              >
                Welcome back{' '}
                <motion.span
                  animate={{ rotate: [0, 18, -10, 14, 0] }}
                  transition={{ duration: 1.2, delay: 1.2, repeat: Infinity, repeatDelay: 5 }}
                  style={{ display: 'inline-block', transformOrigin: '70% 80%' }}
                >
                  👋
                </motion.span>
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 3.5, lineHeight: 1.65, maxWidth: 380 }}
              >
                Sign in to keep your product catalog organized and your team in sync.
              </Typography>
            </motion.div>
          </motion.div>

          {/* ── Glass Card ── */}
          <motion.div
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            style={{ perspective: 1000 }}
          >
            <GlassCard
              sx={{
                p: { xs: 2.5, sm: 3.5 },
                position: 'relative',
                overflow: 'hidden',
                borderRadius: 4,
                boxShadow: isDark
                  ? `0 0 0 1px ${alpha(theme.palette.primary.main, 0.22)}, 0 28px 72px ${alpha('#000', 0.45)}, 0 0 100px ${alpha(theme.palette.primary.main, 0.07)}`
                  : `0 0 0 1px ${alpha(theme.palette.primary.main, 0.14)}, 0 20px 60px ${alpha('#6366f1', 0.1)}, 0 4px 16px ${alpha('#000', 0.06)}`,
              }}
              glow
            >
              {/* Shimmer sweep */}
              <motion.div
                animate={{ x: ['-110%', '210%'] }}
                transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 5, ease: 'easeInOut' }}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '38%',
                  height: '100%',
                  background: `linear-gradient(90deg, transparent, ${alpha('#fff', isDark ? 0.05 : 0.55)}, transparent)`,
                  pointerEvents: 'none',
                  zIndex: 0,
                  transform: 'skewX(-12deg)',
                }}
              />

              {/* Corner sparkles */}
              {[
                { top: 12, right: 14, size: 14, color: '#fbbf24' },
                { top: 28, right: 34, size: 9, color: '#f472b6' },
                { bottom: 12, left: 14, size: 10, color: '#34d399' },
              ].map((s, i) => (
                <motion.div
                  key={i}
                  animate={{ rotate: [0, 180, 360], scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 4 + i, repeat: Infinity, ease: 'linear', delay: i * 0.6 }}
                  style={{
                    position: 'absolute',
                    top: s.top,
                    right: (s as any).right,
                    bottom: (s as any).bottom,
                    left: (s as any).left,
                    zIndex: 0,
                  }}
                >
                  <Star
                    size={s.size}
                    fill={s.color}
                    stroke={s.color}
                    style={{ filter: `drop-shadow(0 2px 5px ${s.color}90)` }}
                  />
                </motion.div>
              ))}

              {/* Form */}
              <Box
                component="form"
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2.5,
                  position: 'relative',
                  zIndex: 1,
                }}
                onSubmit={handleSubmit(onSubmit)}
              >
                {/* Mascot row (desktop — inside card) */}
                <Box sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'center', mb: -1 }}>
                  <CartoonCharacter isTyping={isTyping} isSuccess={isSuccess} />
                </Box>

                {/* Username */}
                <AnimatedTextField
                  focusKey="username"
                  activeFocus={activeFocus}
                  onFocusChange={setActiveFocus}
                >
                  {(focused) => (
                    <TextField
                      label="Username"
                      fullWidth
                      autoComplete="username"
                      error={Boolean(errors.username)}
                      helperText={errors.username?.message}
                      sx={inputSx('username')}
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <motion.div
                                animate={{
                                  scale: focused ? 1.2 : 1,
                                  rotate: focused ? [0, -10, 10, 0] : 0,
                                }}
                                transition={{ duration: 0.35 }}
                              >
                                <User
                                  size={18}
                                  color={
                                    focused
                                      ? theme.palette.primary.main
                                      : theme.palette.text.secondary
                                  }
                                  strokeWidth={2}
                                  style={{ transition: 'color 0.25s' }}
                                />
                              </motion.div>
                            </InputAdornment>
                          ),
                        },
                      }}
                      {...register('username')}
                    />
                  )}
                </AnimatedTextField>

                {/* Password */}
                <AnimatedTextField
                  focusKey="password"
                  activeFocus={activeFocus}
                  onFocusChange={setActiveFocus}
                >
                  {(focused) => (
                    <TextField
                      label="Password"
                      type={show ? 'text' : 'password'}
                      fullWidth
                      autoComplete="current-password"
                      error={Boolean(errors.password)}
                      helperText={errors.password?.message}
                      sx={inputSx('password')}
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <motion.div
                                animate={{
                                  scale: focused ? 1.2 : 1,
                                  rotate: focused ? [0, -8, 8, 0] : 0,
                                }}
                                transition={{ duration: 0.35 }}
                              >
                                <Lock
                                  size={18}
                                  color={
                                    focused
                                      ? theme.palette.primary.main
                                      : theme.palette.text.secondary
                                  }
                                  strokeWidth={2}
                                  style={{ transition: 'color 0.25s' }}
                                />
                              </motion.div>
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <InputAdornment position="end">
                              <motion.div
                                whileHover={{ scale: 1.15 }}
                                whileTap={{ scale: 0.85, rotate: 12 }}
                              >
                                <IconButton
                                  aria-label="toggle password visibility"
                                  onClick={() => setShow((s) => !s)}
                                  size="small"
                                  sx={{
                                    color: 'text.secondary',
                                    '&:hover': {
                                      color: 'primary.main',
                                      background: alpha(theme.palette.primary.main, 0.08),
                                    },
                                  }}
                                >
                                  <AnimatePresence mode="wait">
                                    {show ? (
                                      <motion.div
                                        key="off"
                                        initial={{ opacity: 0, rotate: -90, scale: 0.4 }}
                                        animate={{ opacity: 1, rotate: 0, scale: 1 }}
                                        exit={{ opacity: 0, rotate: 90, scale: 0.4 }}
                                        transition={{ duration: 0.22 }}
                                      >
                                        <EyeOff size={18} strokeWidth={2} />
                                      </motion.div>
                                    ) : (
                                      <motion.div
                                        key="on"
                                        initial={{ opacity: 0, rotate: 90, scale: 0.4 }}
                                        animate={{ opacity: 1, rotate: 0, scale: 1 }}
                                        exit={{ opacity: 0, rotate: -90, scale: 0.4 }}
                                        transition={{ duration: 0.22 }}
                                      >
                                        <Eye size={18} strokeWidth={2} />
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </IconButton>
                              </motion.div>
                            </InputAdornment>
                          ),
                        },
                      }}
                      {...register('password')}
                    />
                  )}
                </AnimatedTextField>

                {/* Remember + JWT */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                  }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        {...register('remember')}
                        size="small"
                        sx={{ '&.Mui-checked': { color: theme.palette.primary.main } }}
                      />
                    }
                    label={
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.82rem' }}>
                        Stay signed in
                      </Typography>
                    }
                  />
                </Box>

                {/* Submit */}
                <motion.div
                  whileHover={!isSubmitting && !isSuccess ? { scale: 1.025, y: -2 } : undefined}
                  whileTap={!isSubmitting && !isSuccess ? { scale: 0.97, y: 0 } : undefined}
                  transition={springConfig}
                >
                 <Button
  type="submit"
  size="large"
  fullWidth
  disabled={isSubmitting || isSuccess}
  sx={{
    py: 1.4,
    fontWeight: 700,
    fontSize: '0.95rem',
    borderRadius: 2.5,
    textTransform: 'none',
    background: isSuccess
      ? 'linear-gradient(135deg, #2ecc71, #27ae60)'
      : 'linear-gradient(135deg, #1976d2, #115293)',
    color: '#fff',
    boxShadow: '0 6px 18px rgba(0,0,0,0.15)',
    transition: 'all 0.3s ease',

    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
    },

    '&:disabled': {
      opacity: 0.7,
      color: '#fff',
    },
  }}
>
  {isSubmitting
    ? 'Signing in...'
    : isSuccess
    ? '🎉 Welcome back!'
    : 'Sign in'}
</Button>
                </motion.div>
              </Box>
            </GlassCard>
          </motion.div>

          {/* ── Divider + Register ── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.1 }}
          >
            <Divider sx={{ my: 3 }}>
              <Typography
                sx={{
                  color: 'text.disabled',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  px: 1,
                  letterSpacing: '0.07em',
                  textTransform: 'uppercase',
                }}
              >
                New here?
              </Typography>
            </Divider>

            <Box
              sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 0.75 }}
            >
              <Typography variant="body2" color="text.secondary">
                Don't have an account?
              </Typography>
              <motion.div whileHover={{ scale: 1.06, y: -1 }} whileTap={{ scale: 0.96 }}>
                <MuiLink
                  component={Link}
                  to={ROUTES.register}
                  underline="none"
                  sx={{
                    fontWeight: 800,
                    fontSize: '0.875rem',
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.4,
                    '&:hover': { gap: 0.8 },
                    transition: 'gap 0.2s ease',
                  }}
                >
                  Create account
                  <ArrowRight size={15} color={theme.palette.primary.main} strokeWidth={2.5} />
                </MuiLink>
              </motion.div>
            </Box>
          </motion.div>
        </Box>
      </Box>
    </Box>
  )
}
