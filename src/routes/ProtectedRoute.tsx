import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '@/redux/hooks'
import { ROUTES } from '@/constants/routes'

export function ProtectedRoute() {
  const token = useAppSelector((s) => s.auth.token)
  const location = useLocation()

  if (!token) {
    return <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
