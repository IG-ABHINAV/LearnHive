import { useDispatch, useStore } from "react-redux"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { FiArrowRight } from "react-icons/fi"
import { login } from "../../../services/operations/authAPI"
import loginDestination from "./loginDestination"
import PasswordField from "./PasswordField"

export default function LoginForm() {
  const dispatch = useDispatch()
  const store = useStore()
  const navigate = useNavigate()
  const { state } = useLocation()

  function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    // The existing action writes the authenticated user before navigating.
    const onLogin = () => {
      const role = store.getState().profile.user?.accountType
      navigate(loginDestination(state?.from, role), { replace: true })
    }
    dispatch(login(fields.get("email").trim(), fields.get("password"), onLogin))
  }

  return (
    <form onSubmit={submit}>
      <label className="lh-account-field">Email address
        <input type="email" name="email" autoComplete="username" required />
      </label>
      <PasswordField label="Password" name="password" autoComplete="current-password" />
      <Link className="lh-account-forgot" to="/forgot-password">Forgot password?</Link>
      <button className="lh-account-submit" type="submit">Sign in <FiArrowRight aria-hidden="true" /></button>
    </form>
  )
}
