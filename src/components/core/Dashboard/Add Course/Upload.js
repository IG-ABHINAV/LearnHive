import { useEffect, useState } from "react"
import { useDropzone } from "react-dropzone"
import { FiUploadCloud } from "react-icons/fi"
import "video-react/dist/video-react.css"
import { Player } from "video-react"

export default function Upload({
  name, label, register, setValue, errors, video = false, viewData = null, editData = null,
}) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState("")
  const source = preview || viewData || editData
  const { getRootProps, getInputProps, isDragActive, fileRejections, open } = useDropzone({
    multiple: false,
    accept: video ? { "video/mp4": [".mp4"] }
      : { "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"] },
    onDrop: files => { if (files[0]) setFile(files[0]) },
  })

  useEffect(() => {
    register(name, { required: true })
  }, [register, name])

  useEffect(() => {
    setValue(name, file || editData || viewData || null)
    if (!file) {
      setPreview("")
      return
    }
    // Large lectures should not be copied into a second base64 string.
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file, name, setValue, editData, viewData])

  return (
    <div className="lh-media">
      <label htmlFor={name}>{label}{!viewData && " *"}</label>
      {!viewData && <input {...getInputProps({ id: name })} />}
      {source ? (
        <>
          {video
            ? <Player aspectRatio="16:9" playsInline src={source} />
            : <img src={source} alt="Course thumbnail preview" />}
          {!viewData && <div className="lh-desk-actions">
            <button className="lh-soft" type="button" onClick={open}>Replace {video ? "video" : "image"}</button>
            {file && <button type="button" onClick={() => setFile(null)}>{editData ? "Undo" : "Remove"}</button>}
          </div>}
        </>
      ) : (
        <div {...getRootProps({ role: "button", "aria-label": "Browse for " + label })}
          className="lh-media-target" data-active={isDragActive}>
          <FiUploadCloud size={25} aria-hidden="true" />
          <strong>Browse or drop {video ? "a video" : "an image"}</strong>
          <small>{video ? "MP4 · 16:9 recommended" : "JPG or PNG · 1024 × 576 recommended"}</small>
        </div>
      )}
      {fileRejections.length > 0 && <p role="alert">Choose one {video ? "MP4 video" : "JPG or PNG image"}.</p>}
      {errors[name] && !source && <p role="alert">{label} is required.</p>}
    </div>
  )
}
