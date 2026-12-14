import { useSelector } from "react-redux"
import { Navigate, useLocation } from "react-router-dom"

export default function PrivateRoute({ children }) {
  const token = useSelector(state => state.auth.token)
  const { pathname, search, hash } = useLocation()
  return token !== null
    ? children
    : <Navigate to="/login" replace state={{ from: pathname + search + hash }} />
}
