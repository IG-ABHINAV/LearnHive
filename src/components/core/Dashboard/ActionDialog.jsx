import { useEffect, useRef } from "react"

// Use the browser's top layer so the room's scroll/transform context doesn't
// clip a confirmation or allow a click through to the workspace behind it.
export default function ActionDialog({ modalData, busy = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} className="lh-dialog" aria-labelledby="lh-confirm-title"
      onCancel={e => { e.preventDefault(); if (!busy) modalData.btn2Handler() }}>
      <h2 id="lh-confirm-title">{modalData.text1}</h2>
      <p>{modalData.text2}</p>
      <div className="lh-desk-actions">
        <button disabled={busy} type="button" className="lh-soft" onClick={modalData.btn2Handler}>
          {modalData.btn2Text}
        </button>
        <button disabled={busy} type="button" className="lh-clay" onClick={modalData.btn1Handler}>
          {busy ? "Working…" : modalData.btn1Text}
        </button>
      </div>
    </dialog>
  )
}
