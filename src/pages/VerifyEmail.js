import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { sendOtp, signUp } from "../services/operations/authAPI"
import AccountFrame from "../components/core/Auth/AccountFrame"

export default function VerifyEmail() {
  const signup = useSelector(state => state.auth.signupData)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [otp, setOtp] = useState("")

  if (!signup) return <Navigate replace to="/signup" />
  const { accountType, firstName, lastName, email, password, confirmPassword } = signup

  function submit(event) {
    event.preventDefault()
    dispatch(signUp(accountType, firstName, lastName, email, password, confirmPassword, otp, navigate))
  }

  return (
    <AccountFrame title="Verify your email" symbol="mail" detail={`Enter the six-digit code sent to ${email}.`}>
      <form onSubmit={submit}>
        <label className="lh-account-field">Verification code
          <input name="otp" type="text" autoComplete="one-time-code" inputMode="numeric" required
            value={otp} pattern="[0-9]{6}" maxLength={6} title="Enter all six digits."
            onChange={e => setOtp(e.target.value.replace(/\D/g, ""))} />
        </label>
        <button type="submit" className="lh-account-submit">Verify email</button>
      </form>
      <div className="lh-account-footer">
        <Link to="/signup">Back to sign up</Link>
        <button type="button" onClick={() => dispatch(sendOtp(email, navigate))}>Resend code</button>
      </div>
    </AccountFrame>
  )
}
