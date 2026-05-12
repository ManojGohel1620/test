import {
  Box,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { motion } from 'framer-motion'
import { BarChart3, Command, LayoutGrid, LogOut, Sparkles } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { setCommandPaletteOpen } from '@/redux/slices/uiSlice'
import { drawerSlide } from '@/animations/variants'
import { logout } from '@/redux/slices/authSlice'

type NavItem = {
  label: string
  action: () => void
  icon: React.ReactNode
  selected: boolean
}

type AppSidebarProps = {
  onNavigate?: () => void
}

export function AppSidebar({ onNavigate }: AppSidebarProps) {
  const theme = useTheme()
  const collapsed = useAppSelector((s) => s.ui.sidebarCollapsed)
  const mdUp = useMediaQuery(theme.breakpoints.up('md'))
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useAppDispatch()

  // ✅ Single source of truth: are we in icon-only mode?
  const isCollapsed = collapsed && mdUp

  const width = isCollapsed ? 72 : 260

  const onProducts = () => {
    navigate(ROUTES.products)
    onNavigate?.()
  }

  const onAnalytics = () => {
    navigate({ pathname: ROUTES.products, hash: 'analytics' })
    onNavigate?.()
  }

  const handleLogout = () => {
    dispatch(logout())
    navigate(ROUTES.login)
  }

  const items: NavItem[] = [
    {
      label: 'Products',
      action: onProducts,
      icon: <LayoutGrid size={18} />,
      selected:
        location.pathname === ROUTES.products && location.hash !== '#analytics',
    },
    {
      label: 'Analytics',
      action: onAnalytics,
      icon: <BarChart3 size={18} />,
      selected:
        location.pathname === ROUTES.products && location.hash === '#analytics',
    },
  ]

  return (
    <motion.div
      variants={drawerSlide}
      initial="hidden"
      animate="visible"
      style={{
        width,
        minHeight: 0,        // ✅ Allows flex children to scroll if needed
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',  // ✅ Clips text during collapse width transition
        transition: 'width 240ms cubic-bezier(0.22, 1, 0.36, 1)',
        borderRight: `1px solid ${alpha(theme.palette.divider, 0.45)}`,
        background:
          theme.palette.mode === 'dark'
            ? alpha('#020617', 0.78)
            : alpha(theme.palette.background.default, 0.92),
        backdropFilter: 'blur(18px)',
      }}
    >
      {/* ── Logo / Brand ── */}
      <Box
        sx={{
          px: isCollapsed ? 1.25 : 2,
          py: 2.25,
          // ✅ Prevent brand row from wrapping on narrow widths
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          {/* Gradient icon badge */}
          <Box
            sx={{
              width: 38,
              height: 38,
              flexShrink: 0,              // ✅ Never squish the icon badge
              borderRadius: 2,
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              display: 'grid',
              placeItems: 'center',
              boxShadow: `0 12px 28px ${alpha(theme.palette.primary.main, 0.35)}`,
            }}
          >
            <Sparkles color="#fff" size={18} />
          </Box>

          {/* ✅ Only render text when not collapsed — avoids layout shift */}
          {!isCollapsed && (
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                variant="subtitle2"
                noWrap                   // ✅ Prevents text overflow during transition
                sx={{ fontWeight: 800, letterSpacing: 0.4 }}
              >
               TaskFlow Admin
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
               Product Management Suite
              </Typography>
            </Box>
          )}
        </Box>
      </Box>

      <Divider sx={{ opacity: 0.35 }} />

      {/* ── Navigation ── */}
      <Box
        sx={{
          px: 1.25,
          pt: 2,
          pb: 1.5,
          flex: 1,           // ✅ Takes all available space, pushing logout down
          overflowY: 'auto', // ✅ Scrollable if many nav items added later
        }}
      >
        {/* Command palette shortcut */}
        {/* <Tooltip
          title={isCollapsed ? 'Command palette (Ctrl / ⌘ + K)' : ''}
          placement="right"
        >
          <ListItemButton
            onClick={() => dispatch(setCommandPaletteOpen(true))}
            sx={{
              borderRadius: 2,
              mb: 1,
              // ✅ Centre icon when collapsed
              justifyContent: isCollapsed ? 'center' : 'flex-start',
              border: `1px dashed ${alpha(theme.palette.primary.main, 0.35)}`,
              background: alpha(theme.palette.primary.main, 0.06),
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: isCollapsed ? 'unset' : 36, // ✅ No dead space in icon mode
                color: 'text.secondary',
              }}
            >
              <Command size={18} />
            </ListItemIcon>

            {!isCollapsed && (
              <ListItemText
                primary="Command menu"
                secondary="Search anything"
                slotProps={{
                  primary: { sx: { fontWeight: 700, fontSize: 13 } },
                  secondary: { sx: { fontSize: 11 } },
                }}
              />
            )}
          </ListItemButton>
        </Tooltip> */}

        {/* Main nav items */}
        <List sx={{ py: 0 }}>
          {items.map((item) => (
            <Tooltip
              key={item.label}
              title={isCollapsed ? item.label : ''}   // ✅ Tooltip label in collapsed mode
              placement="right"
            >
              <ListItemButton
                selected={item.selected}
                onClick={item.action}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  justifyContent: isCollapsed ? 'center' : 'flex-start', // ✅
                  '&.Mui-selected': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.14),
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: isCollapsed ? 'unset' : 36, // ✅
                    color: 'text.secondary',
                  }}
                >
                  {item.icon}
                </ListItemIcon>

                {!isCollapsed && (
                  <ListItemText
                    primary={item.label}
                    slotProps={{
                      primary: { sx: { fontWeight: 600, fontSize: 13 } },
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          ))}
        </List>
      </Box>

      {/* ── Logout — always pinned to bottom ── */}
      <Divider sx={{ opacity: 0.35 }} />

      <Box sx={{ p: 1.25, flexShrink: 0 }}>
        <Tooltip title={isCollapsed ? 'Log out' : ''} placement="right">
          <ListItemButton
            onClick={handleLogout}
            sx={{
              borderRadius: 2,
              justifyContent: isCollapsed ? 'center' : 'flex-start', // ✅
              color: theme.palette.error.main,
              '&:hover': {
                backgroundColor: alpha(theme.palette.error.main, 0.08),
              },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: isCollapsed ? 'unset' : 36, // ✅
                color: theme.palette.error.main,
              }}
            >
              <LogOut size={18} />
            </ListItemIcon>

            {/* ✅ Hide text label when collapsed */}
            {!isCollapsed && (
              <ListItemText
                primary="Log out"
                slotProps={{
                  primary: {
                    sx: { fontWeight: 600, fontSize: 13 },
                  },
                }}
              />
            )}
          </ListItemButton>
        </Tooltip>
      </Box>
    </motion.div>
  )
}