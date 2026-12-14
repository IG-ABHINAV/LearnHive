import { useDispatch } from "react-redux"
import { Link, useNavigate, useParams } from "react-router-dom"
import { resetPassword } from "../services/operations/authAPI"
import AccountFrame from "../components/core/Auth/AccountFrame"
import PasswordField from "../components/core/Auth/PasswordField"

export default function UpdatePassword() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()

  function submit(event) {
    event.preventDefault()
    const { password, confirmPassword } = event.currentTarget.elements
    if (password.value !== confirmPassword.value) {
      confirmPassword.setCustomValidity("Passwords do not match.")
      confirmPassword.reportValidity()
      return
    }
    dispatch(resetPassword(password.value, confirmPassword.value, id, navigate))
  }

  return (
    <AccountFrame title="Choose a new password">
      <form onSubmit={submit} onInput={e => e.currentTarget.elements.confirmPassword.setCustomValidity("")}>
        <PasswordField label="New password" name="password" />
        <PasswordField label="Confirm new password" name="confirmPassword" />
        <button type="submit" className="lh-account-submit">Reset password</button>
      </form>
      <div className="lh-account-footer"><Link to="/login">Back to sign in</Link></div>
    </AccountFrame>
  )
}
