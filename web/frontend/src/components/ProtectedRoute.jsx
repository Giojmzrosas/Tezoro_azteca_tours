import { Navigate, useLocation } from 'react-router-dom'
import { getSession } from '../services/session'

export default function ProtectedRoute({ children }) {
  const location = useLocation()
  const from = `${location.pathname}${location.search}${location.hash}`
  return getSession().token ? children : <Navigate to="/login" state={{ from }} replace />
}
