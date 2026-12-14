import { useState } from "react"
import { FiTrash2 } from "react-icons/fi"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { deleteProfile } from "../../../../services/operations/SettingsAPI"
import ActionDialog from "../ActionDialog"

export default function DeleteAccount() {
  const { token } = useSelector(state => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)

  async function remove() {
    if (busy) return
    setBusy(true)
    try {
      await dispatch(deleteProfile(token, navigate))
    } finally {
      setBusy(false)
      setConfirm(false)
    }
  }

  return (
    <section className="lh-desk-section">
      <h2>Delete account</h2>
      <p>This permanently removes your account and access to your courses, including paid courses.</p>
      <button className="lh-danger" type="button" onClick={() => setConfirm(true)}><FiTrash2 /> Delete account</button>
      {confirm && <ActionDialog busy={busy} modalData={{
        text1: "Permanently delete your account?",
        text2: "You’ll lose your LearnHive profile and course access. This can’t be undone.",
        btn1Text: "Delete account",
        btn2Text: "Cancel",
        btn1Handler: remove,
        btn2Handler: () => setConfirm(false),
      }} />}
    </section>
  )
}
