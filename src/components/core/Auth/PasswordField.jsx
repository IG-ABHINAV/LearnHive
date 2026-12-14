import { useId, useState } from "react"
import { FiEye, FiEyeOff } from "react-icons/fi"

export default function PasswordField({ label, autoComplete = "new-password", ...input }) {
  const [visible, setVisible] = useState(false)
  const id = useId()
  return (
    <div className="lh-account-field">
      <label htmlFor={id}>{label}</label>
      <div className="lh-password">
        <input {...input} id={id} autoComplete={autoComplete} type={visible ? "text" : "password"} required />
        <button type="button" aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}
          onClick={() => setVisible(value => !value)}>
          {visible ? <FiEyeOff size={19} /> : <FiEye size={19} />}
        </button>
      </div>
    </div>
  )
}
