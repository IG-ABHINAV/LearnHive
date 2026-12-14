import { useSelector } from "react-redux"
import { FiKey, FiUser, FiMail } from "react-icons/fi"
import "./Account.css"

export default function AccountFrame({ title, detail, symbol = "key", children }) {
  const busy = useSelector(state => state.auth.loading)
  const Icon = symbol === "user" ? FiUser : symbol === "mail" ? FiMail : FiKey

  return (
    <section className="lh-account" aria-labelledby="account-title">
      <header>
        <span className="lh-account-seal"><Icon size={24} aria-hidden="true" /></span>
        <h1 id="account-title">{title}</h1>
      </header>
      {detail && <p className="lh-account-detail">{detail}</p>}
      <fieldset disabled={busy} aria-busy={busy} className="lh-account-controls">
        {children}
      </fieldset>
      {busy && <p className="lh-account-progress" role="status">Please wait…</p>}
    </section>
  )
}
