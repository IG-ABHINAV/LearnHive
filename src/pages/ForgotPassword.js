import { useState } from "react"
import { useDispatch } from "react-redux"
import { Link } from "react-router-dom"
import { getPasswordResetToken } from "../services/operations/authAPI"
import AccountFrame from "../components/core/Auth/AccountFrame"

export default function ForgotPassword() {
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)
  const dispatch = useDispatch()

  function submit(event) {
    event.preventDefault()
    dispatch(getPasswordResetToken(email.trim(), setSent))
  }

  return (
    <AccountFrame title={sent ? "Check your email" : "Reset your password"} symbol="mail"
      detail={sent ? `We sent reset instructions to ${email}.` : "Enter the email address you use for LearnHive."}>
      <form onSubmit={submit}>
        {!sent && <label className="lh-account-field">Email address
          <input required type="email" autoComplete="email" name="email" value={email}
            onChange={event => setEmail(event.target.value)} />
        </label>}
        <button type="submit" className="lh-account-submit">{sent ? "Resend email" : "Send reset link"}</button>
      </form>
      <div className="lh-account-footer"><Link to="/login">Back to sign in</Link></div>
    </AccountFrame>
  )
}
