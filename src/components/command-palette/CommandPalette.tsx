import {
  Box,
  Dialog,
  DialogContent,
  InputBase,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  alpha,
  useTheme,
} from '@mui/material'
import {
  BarChart3,
  LayoutGrid,
  LogOut,
  Moon,
  PackageSearch,
  Sun,
  SunMoon,
} from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { logout } from '@/redux/slices/authSlice'
import { setCommandPaletteOpen, setThemeMode } from '@/redux/slices/uiSlice'
import type { ThemeMode } from '@/redux/slices/uiSlice'
import { ROUTES } from '@/constants/routes'

type CommandItem = {
  id: string
  label: string
  hint?: string
  icon: React.ReactNode
  keywords: string[]
  action: () => void
}

export function CommandPalette() {
  const open = useAppSelector((s) => s.ui.commandPaletteOpen)
  const themeMode = useAppSelector((s) => s.ui.themeMode)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const theme = useTheme()
  const [query, setQuery] = useState('')

  const close = useCallback(() => {
    dispatch(setCommandPaletteOpen(false))
    setQuery('')
  }, [dispatch])

  const cycleTheme = useCallback(() => {
    const order: ThemeMode[] = ['light', 'dark', 'system']
    const idx = order.indexOf(themeMode)
    dispatch(setThemeMode(order[(idx + 1) % order.length]))
  }, [dispatch, themeMode])

  const items = useMemo<CommandItem[]>(
    () => [
      {
        id: 'products',
        label: 'Open products workspace',
        hint: 'Inventory & analytics',
        icon: <LayoutGrid size={18} />,
        keywords: ['products', 'inventory', 'catalog'],
        action: () => {
          navigate(ROUTES.products)
          close()
        },
      },
      {
        id: 'palette-search',
        label: 'Focus catalog search',
        hint: 'Shortcut ready',
        icon: <PackageSearch size={18} />,
        keywords: ['search', 'find'],
        action: () => {
          navigate(ROUTES.products)
          close()
          window.setTimeout(() => {
            document.getElementById('global-product-search')?.focus()
          }, 120)
        },
      },
      {
        id: 'analytics',
        label: 'Jump to analytics deck',
        hint: 'Performance overview',
        icon: <BarChart3 size={18} />,
        keywords: ['analytics', 'charts', 'dashboard'],
        action: () => {
          navigate(`${ROUTES.products}#analytics`)
          close()
        },
      },
      {
        id: 'theme',
        label: 'Cycle appearance',
        hint: `Current • ${themeMode}`,
        icon:
          themeMode === 'dark' ? (
            <Moon size={18} />
          ) : themeMode === 'light' ? (
            <Sun size={18} />
          ) : (
            <SunMoon size={18} />
          ),
        keywords: ['theme', 'dark', 'light', 'mode'],
        action: () => cycleTheme(),
      },
      {
        id: 'logout',
        label: 'Sign out securely',
        hint: 'Clears session',
        icon: <LogOut size={18} />,
        keywords: ['logout', 'exit'],
        action: () => {
          dispatch(logout())
          navigate(ROUTES.login)
          close()
        },
      },
    ],
    [dispatch, navigate, themeMode, close, cycleTheme],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) => {
      const hay = [item.label, item.hint, ...item.keywords].join(' ').toLowerCase()
      return hay.includes(q)
    })
  }, [items, query])

  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      open={open}
      onClose={close}
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
            overflow: 'hidden',
            border: `1px solid ${alpha(theme.palette.divider, 0.35)}`,
            background:
              theme.palette.mode === 'dark'
                ? alpha(theme.palette.background.paper, 0.82)
                : alpha('#ffffff', 0.92),
            backdropFilter: 'blur(18px)',
          },
        },
      }}
    >
      <Box
        sx={{
          px: 2,
          py: 1.5,
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.35)}`,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <PackageSearch size={18} />
        <InputBase
          autoFocus
          placeholder="Type a command or search…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          sx={{ flex: 1, fontSize: 15 }}
        />
        <Typography variant="caption" color="text.secondary">
          ESC
        </Typography>
      </Box>
      <DialogContent sx={{ p: 0 }}>
        <List dense sx={{ py: 1 }}>
          {filtered.map((item) => (
            <ListItemButton
              key={item.id}
              onClick={item.action}
              sx={{
                py: 1.25,
                px: 2,
                '&:hover': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.08),
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'text.secondary' }}>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                secondary={item.hint}
                slotProps={{
                  primary: { sx: { fontWeight: 600, fontSize: 14 } },
                  secondary: { sx: { fontSize: 12 } },
                }}
              />
            </ListItemButton>
          ))}
          {!filtered.length ? (
            <Box sx={{ px: 2, py: 3 }}>
              <Typography variant="body2" color="text.secondary">
                No commands match your query.
              </Typography>
            </Box>
          ) : null}
        </List>
      </DialogContent>
    </Dialog>
  )
}
