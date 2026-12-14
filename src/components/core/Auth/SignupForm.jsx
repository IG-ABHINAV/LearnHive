import { useDispatch } from "react-redux"
import { useLocation, useNavigate, useSearchParams } from "react-router-dom"
import { FiArrowRight } from "react-icons/fi"
import { sendOtp } from "../../../services/operations/authAPI"
import { setSignupData } from "../../../slices/authSlice"
import { ACCOUNT_TYPE } from "../../../utils/constants"
import PasswordField from "./PasswordField"

export default function SignupForm() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [params] = useSearchParams()
  const { state } = useLocation()
  const teach = params.get("role") === "instructor" || state?.accountType === ACCOUNT_TYPE.INSTRUCTOR

  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    if (data.password !== data.confirmPassword) {
      form.elements.confirmPassword.setCustomValidity("Passwords do not match.")
      form.elements.confirmPassword.reportValidity()
      return
    }
    data.email = data.email.trim()
    dispatch(setSignupData(data))
    dispatch(sendOtp(data.email, navigate))
  }

  return (
    <form onSubmit={submit} onInput={e => e.currentTarget.elements.confirmPassword.setCustomValidity("")}>
      <fieldset className="lh-account-roles" key={String(teach)}>
        <legend>Account type</legend>
        {[ACCOUNT_TYPE.STUDENT, ACCOUNT_TYPE.INSTRUCTOR].map(role => (
          <label key={role}>
            <input type="radio" value={role} name="accountType"
              defaultChecked={role === (teach ? ACCOUNT_TYPE.INSTRUCTOR : ACCOUNT_TYPE.STUDENT)} />
            <span>{role}</span>
          </label>
        ))}
      </fieldset>
      <div className="lh-account-pair">
        <label className="lh-account-field">First name
          <input type="text" name="firstName" autoComplete="given-name" required />
        </label>
        <label className="lh-account-field">Last name
          <input type="text" name="lastName" autoComplete="family-name" required />
        </label>
      </div>
      <label className="lh-account-field">Email address
        <input type="email" name="email" autoComplete="email" required />
      </label>
      <div className="lh-account-pair">
        <PasswordField label="Create password" name="password" />
        <PasswordField label="Confirm password" name="confirmPassword" />
      </div>
      <button type="submit" className="lh-account-submit">Create account <FiArrowRight aria-hidden="true" /></button>
    </form>
  )
}
