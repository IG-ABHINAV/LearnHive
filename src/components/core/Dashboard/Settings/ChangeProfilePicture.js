import { useEffect, useRef, useState } from "react"
import { FiUpload } from "react-icons/fi"
import { useDispatch, useSelector } from "react-redux"
import { updateDisplayPicture } from "../../../../services/operations/SettingsAPI"

export default function ChangeProfilePicture() {
  const { token } = useSelector(state => state.auth)
  const { user } = useSelector(state => state.profile)
  const dispatch = useDispatch()
  const [busy, setBusy] = useState(false)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState("")
  const fileInput = useRef(null)

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  async function upload() {
    if (busy || !file) return
    setBusy(true)
    try {
      const data = new FormData()
      data.append("displayPicture", file)
      await dispatch(updateDisplayPicture(token, data))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="lh-profile-heading">
      {(preview || user?.image) && <img src={preview || user.image} alt="Profile preview" />}
      <div>
        <h2>Profile picture</h2>
        <div className="lh-desk-actions">
          <input hidden type="file" aria-label="Choose profile picture" ref={fileInput}
            onChange={event => { if (event.target.files[0]) setFile(event.target.files[0]) }}
            accept="image/png, image/gif, image/jpeg" />
          <button className="lh-soft" type="button" onClick={() => fileInput.current.click()} disabled={busy}>Select</button>
          <button className="lh-clay" type="button" disabled={!file || busy} onClick={upload}>
            <FiUpload size={16} />{busy ? "Uploading…" : "Upload"}
          </button>
        </div>
      </div>
    </div>
  )
}
