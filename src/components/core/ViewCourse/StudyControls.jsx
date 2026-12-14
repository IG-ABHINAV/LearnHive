import React, { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { buyCourse, checkoutConfigured } from "../../../services/operations/studentFeaturesAPI"
import { ACCOUNT_TYPE } from "../../../utils/constants"
import "./study.css"

export function StudyNotice({ title, loading, retry, children }) {
  return (
    <section className="lh-study">
      <h1>{title}</h1>
      <div role={loading ? "status" : "alert"}>{children}</div>
      {!loading && (
        <div className="lh-actions">
          {retry && <button type="button" className="lh-key" onClick={retry}>Try again</button>}
          <Link className="lh-link" to="/catalog">Browse courses</Link>
        </div>
      )}
    </section>
  )
}

export function Cover({ course }) {
  const [failed, setFailed] = useState(null)
  return (
    <span className="lh-cover" aria-hidden="true">
      {course.thumbnail && failed !== course.thumbnail
        ? <img src={course.thumbnail} alt="" loading="lazy" onError={() => setFailed(course.thumbnail)} />
        : <span>{course.courseName?.charAt(0) || "L"}</span>}
    </span>
  )
}

export function Checkout({ courseIds }) {
  const { token } = useSelector((state) => state.auth)
  const { user } = useSelector((state) => state.profile)
  const verifying = useSelector((state) => state.course?.paymentLoading)
  const [opening, setOpening] = useState(false)
  const [failed, setFailed] = useState(false)
  const navigate = useNavigate()
  const dispatch = useDispatch()

  if (!token) return <Link className="lh-key" to="/login">Log in to buy</Link>
  if (user?.accountType !== ACCOUNT_TYPE.STUDENT) return <p>Only students can purchase courses.</p>
  if (!checkoutConfigured) return <p>Checkout is unavailable in this preview.</p>

  async function startCheckout() {
    if (opening || verifying || !courseIds.length) return
    setOpening(true)
    setFailed(false)
    try {
      const result = await buyCourse(token, courseIds, user, navigate, dispatch)
      if (result === false) setFailed(true)
    } catch {
      setFailed(true)
    } finally {
      setOpening(false)
    }
  }

  return (
    <>
      <button type="button" className="lh-key" disabled={opening || verifying} onClick={startCheckout}>
        {verifying ? "Verifying payment…" : opening ? "Opening checkout…" : "Buy now"}
      </button>
      {failed && <p role="alert">Checkout could not open. Please try again.</p>}
    </>
  )
}
