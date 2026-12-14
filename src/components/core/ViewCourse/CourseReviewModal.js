import React, { useEffect, useRef, useState } from "react"
import { useSelector } from "react-redux"
import { createRating } from "../../../services/operations/courseDetailsAPI"

export default function CourseReviewModal({ setReviewModal }) {
  const dialog = useRef(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const { user } = useSelector((state) => state.profile)
  const { token } = useSelector((state) => state.auth)
  const { courseEntireData } = useSelector((state) => state.viewCourse)

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    const form = new FormData(event.currentTarget)
    const review = String(form.get("review") || "").trim()
    const rating = Number(form.get("rating"))
    if (!review || rating < 1 || rating > 5) {
      setError("Choose a rating and write a review.")
      return
    }
    setSaving(true)
    setError("")
    try {
      const posted = await createRating({ courseId: courseEntireData._id, rating, review }, token)
      if (!posted) throw new Error("Review unavailable")
      setReviewModal(false)
    } catch {
      setError("Review not posted. Check whether you’ve already reviewed this course, or try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <dialog className="lh-dialog" ref={dialog} aria-labelledby="lh-review-title"
      onCancel={(event) => { event.preventDefault(); if (!saving) setReviewModal(false) }}>
      <h2 id="lh-review-title">Review this course</h2>
      <p>{courseEntireData.courseName}</p>
      <p>Posting publicly as {user?.firstName} {user?.lastName}</p>
      <form onSubmit={submit}>
        <fieldset disabled={saving}>
          <legend>Rating out of 5</legend>
          <div className="lh-scale">
            {[1, 2, 3, 4, 5].map((rating) => (
              <label key={rating}><input type="radio" name="rating" value={rating} required /> {rating}</label>
            ))}
          </div>
        </fieldset>
        <label htmlFor="lh-review-text">Your experience</label>
        <textarea id="lh-review-text" name="review" rows={4} required disabled={saving} />
        {error && <p role="alert">{error}</p>}
        <div className="lh-actions">
          <button className="lh-key" disabled={saving} type="submit">{saving ? "Posting…" : "Post review"}</button>
          <button className="lh-link" disabled={saving} type="button" onClick={() => setReviewModal(false)}>Cancel</button>
        </div>
      </form>
    </dialog>
  )
}
