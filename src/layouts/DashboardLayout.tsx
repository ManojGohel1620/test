import { Box, SwipeableDrawer, useMediaQuery, useTheme } from '@mui/material'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { CommandPalette } from '@/components/command-palette/CommandPalette'
import { useAppDispatch } from '@/redux/hooks'
import { setCommandPaletteOpen } from '@/redux/slices/uiSlice'
import { bootstrapSession } from '@/redux/slices/authSlice'

export function DashboardLayout() {
  const theme = useTheme()
  const mdUp = useMediaQuery(theme.breakpoints.up('md'))
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const dispatch = useAppDispatch()

  useEffect(() => {
    dispatch(bootstrapSession())
  }, [dispatch])

  useEffect(() => {
    const openPalette = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        dispatch(setCommandPaletteOpen(true))
      }
    }
    window.addEventListener('keydown', openPalette)
    return () => window.removeEventListener('keydown', openPalette)
  }, [dispatch])

  const sidebar = (
    <AppSidebar
      onNavigate={() => {
        setMobileOpen(false)
      }}
    />
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', background: theme.palette.background.default }}>
      {mdUp ? (
        sidebar
      ) : (
        <SwipeableDrawer
          anchor="left"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          onOpen={() => setMobileOpen(true)}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              // width: 280,
              border: 'none',
              // background: 'transparent',
            },
          }}
        >
          {sidebar}
        </SwipeableDrawer>
      )}

      <Box component="main" sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <AppHeader onOpenMobileNav={() => setMobileOpen(true)} />
        <Box sx={{ flex: 1, p: { xs: 2, md: 3 }, overflow: 'auto' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname + location.hash}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </Box>
      </Box>

      <CommandPalette />
    </Box>
  )
}
