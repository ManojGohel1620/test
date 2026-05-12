import {
  AppBar,
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { motion } from 'framer-motion'
import { Menu, Moon, PanelLeft, Search, Sun, SunMoon } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { setSearch } from '@/redux/slices/productsSlice'
import { setThemeMode, toggleSidebar } from '@/redux/slices/uiSlice'
import type { ThemeMode } from '@/redux/slices/uiSlice'
import { useDebounce } from '@/hooks/useDebounce'
import { useEffect, useState } from 'react'

const MotionBar = motion(AppBar)

type AppHeaderProps = {
  onOpenMobileNav?: () => void
}

export function AppHeader({ onOpenMobileNav }: AppHeaderProps) {
  const theme = useTheme()
  const mdUp = useMediaQuery(theme.breakpoints.up('md'))
  const dispatch = useAppDispatch()
  const mode = useAppSelector((s) => s.ui.themeMode)
  const search = useAppSelector((s) => s.products.filters.search)
  const [local, setLocal] = useState(search)
  const debounced = useDebounce(local, 420)

  useEffect(() => {
    dispatch(setSearch(debounced))
  }, [debounced, dispatch])

  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)')
  const resolvedMode: 'light' | 'dark' =
    mode === 'system' ? (prefersDarkMode ? 'dark' : 'light') : mode

  const themeIcon =
    mode === 'dark' ? (
      <Moon size={18} />
    ) : mode === 'light' ? (
      <Sun size={18} />
    ) : (
      <SunMoon size={18} />
    )

  const cycle = () => {
    const order: ThemeMode[] = ['light', 'dark', 'system']
    const idx = order.indexOf(mode)
    dispatch(setThemeMode(order[(idx + 1) % order.length]))
  }

  return (
    <MotionBar
      elevation={0}
      position="sticky"
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      sx={(t) => ({
        borderBottom: `1px solid ${alpha(t.palette.divider, 0.35)}`,
        background:
          t.palette.mode === 'dark'
            ? alpha('#020617', 0.72)
            : alpha(t.palette.background.paper, 0.82),
        backdropFilter: 'blur(16px)',
      })}
    >
      <Toolbar
        sx={{
          gap: 1.5,
          minHeight: 72,
          // ✅ Prevent toolbar children from overflowing
          overflow: 'hidden',
        }}
      >
        {/* ── Nav toggle ── */}
        {!mdUp ? (
          <IconButton
            onClick={onOpenMobileNav}
            edge="start"
            aria-label="open navigation"
            // ✅ Prevent this icon from shrinking
            sx={{ flexShrink: 0 }}
          >
            <Menu size={20} />
          </IconButton>
        ) : (
          <Tooltip title="Toggle sidebar">
            <IconButton
              onClick={() => dispatch(toggleSidebar())}
              edge="start"
              aria-label="toggle sidebar"
              sx={{ flexShrink: 0 }}
            >
              <PanelLeft size={20} />
            </IconButton>
          </Tooltip>
        )}

        {/* ── Title — hidden on mobile so search has full room ── */}
        <Box
          sx={{
            display: { xs: 'none', md: 'flex' }, // ✅ Hidden on mobile
            flexDirection: 'column',
            flexShrink: 0,
          }}
        >
          <Typography
            variant="overline"
            color="text.secondary"
            sx={{ lineHeight: 1.1 }}
          >
            Live workspace
          </Typography>
          <Typography
            variant="h6"
            sx={{ fontWeight: 800, letterSpacing: -0.4 }}
          >
            Catalog intelligence
          </Typography>
        </Box>

        {/* ── Search box ── */}
        <TextField
          id="global-product-search"
          size="small"
          placeholder="Search products…"   // ✅ Shorter placeholder for mobile
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          sx={{
            ml: { xs: 0, md: 2 },
            // ✅ Key fix: flex: 1 + minWidth: 0 together properly
            //    constrains the field inside the flex row
            flex: 1,
            minWidth: 0,
            // ✅ Cap width on desktop; let it fill on mobile
            maxWidth: { xs: '100%', md: 520 },
            '& .MuiOutlinedInput-root': {
              borderRadius: 999,
              backgroundColor: alpha(theme.palette.primary.main, 0.04),
            },
            // ✅ Ensure inner input text doesn't overflow
            '& .MuiInputBase-input': {
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            },
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} />
                </InputAdornment>
              ),
            },
          }}
        />

        {/* ── Right actions ── */}
        <Box
          sx={{
            ml: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexShrink: 0, // ✅ Never let the theme button get squeezed off
          }}
        >
          <Tooltip title={`Theme • ${mode} (resolved ${resolvedMode})`}>
            <IconButton onClick={cycle} aria-label="toggle color theme">
              {themeIcon}
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </MotionBar>
  )
}