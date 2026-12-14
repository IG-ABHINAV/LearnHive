import { useSelector } from "react-redux"
import { Link } from "react-router-dom"
import { changePassword } from "../../../../services/operations/SettingsAPI"
import PasswordField from "../../Auth/PasswordField"

export default function UpdatePassword() {
  const { token } = useSelector(state => state.auth)

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    await changePassword(token, data)
  }

  return (
    <form className="lh-desk-section" onSubmit={submit}>
      <h2>Password</h2>
      <div className="lh-pair">
        <PasswordField name="oldPassword" label="Current password" autoComplete="current-password" />
        <PasswordField name="newPassword" label="New password" />
      </div>
      <div className="lh-desk-actions">
        <Link className="lh-soft" to="/dashboard/my-profile">Cancel</Link>
        <button className="lh-clay" type="submit">Update password</button>
      </div>
    </form>
  )
}
