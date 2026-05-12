import { CssBaseline, ThemeProvider, useMediaQuery } from '@mui/material'
import { useEffect, useMemo } from 'react'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { BrowserRouter, useNavigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { persistor, store } from '@/redux/store'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { logout } from '@/redux/slices/authSlice'
import { createAppTheme } from '@/app/theme'
import { ROUTES } from '@/constants/routes'

function ThemeBridge({ children }: { children: React.ReactNode }) {
  const modePref = useAppSelector((s) => s.ui.themeMode)
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)')
  const mode = useMemo<'light' | 'dark'>(() => {
    if (modePref === 'system') return prefersDark ? 'dark' : 'light'
    return modePref
  }, [modePref, prefersDark])

  const theme = useMemo(() => createAppTheme(mode), [mode])

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  )
}

function UnauthorizedBridge() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  useEffect(() => {
    const handler = () => {
      dispatch(logout())
      navigate(ROUTES.login, { replace: true })
    }
    window.addEventListener('auth:unauthorized', handler)
    return () => window.removeEventListener('auth:unauthorized', handler)
  }, [dispatch, navigate])

  return null
}

function PersistGateway({ children }: { children: React.ReactNode }) {
  return (
    <PersistGate persistor={persistor} loading={null}>
      {children}
    </PersistGate>
  )
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <PersistGateway>
        <BrowserRouter>
          <ThemeBridge>
            <UnauthorizedBridge />
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4200,
                style: {
                  borderRadius: 14,
                  border: '1px solid rgba(148,163,184,0.25)',
                  backdropFilter: 'blur(12px)',
                },
              }}
            />
          </ThemeBridge>
        </BrowserRouter>
      </PersistGateway>
    </Provider>
  )
}
