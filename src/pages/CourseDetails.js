import React, { useCallback, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import copy from "copy-to-clipboard"
import { fetchCourseDetails } from "../services/operations/courseDetailsAPI"
import { addToCart } from "../slices/cartSlice"
import { ACCOUNT_TYPE } from "../utils/constants"
import { Checkout, Cover, StudyNotice } from "../components/core/ViewCourse/StudyControls"
import { amount, isEnrolled, lessonsFor, ratingText, rupees, useStudyResource } from "../components/core/ViewCourse/study"

function instructionsFor(value) {
  if (!value) return []
  let items = value
  if (typeof value === "string") {
    try { items = JSON.parse(value) } catch { items = [value] }
  }
  return (Array.isArray(items) ? items : [items]).filter((item) => typeof item === "string" && item.trim())
}

function CourseActions({ course }) {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.profile)
  const { token } = useSelector((state) => state.auth)
  const inCart = useSelector((state) => state.cart.cart.some((item) => item._id === course._id))
  const [copied, setCopied] = useState("")
  const enrolled = token && isEnrolled(course, user?._id)
  const cost = amount(course.price)
  const student = user?.accountType === ACCOUNT_TYPE.STUDENT

  function addCourse() {
    if (!student || !token || cost == null || enrolled || inCart) return
    // Only keep the information needed by the cart, never lesson or student data.
    const { _id, courseName, thumbnail, category, ratingAndReviews } = course
    dispatch(addToCart({
      _id, courseName, thumbnail, price: String(cost), category: { name: category?.name },
      ratingAndReviews: ratingAndReviews?.map((entry) => ({ rating: entry?.rating })) || [],
    }))
  }

  return (
    <>
      <div className="lh-actions">
        {enrolled ? <Link className="lh-key" to="/dashboard/enrolled-courses">Go to my learning</Link> : cost != null && (
          <>
            <Checkout courseIds={[course._id]} />
            {!token ? <Link className="lh-key lh-alt" to="/login">Log in to add to cart</Link>
              : student && (inCart ? <Link className="lh-key lh-alt" to="/dashboard/cart">View cart</Link>
                : <button className="lh-key lh-alt" onClick={addCourse}>Add to cart</button>)}
          </>
        )}
        <button className="lh-link" onClick={() => setCopied(copy(window.location.href) ? "Link copied." : "Copy the link from your address bar.")}>Share</button>
      </div>
      {copied && <p role="status">{copied}</p>}
    </>
  )
}

export default function CourseDetails() {
  const { courseId } = useParams()
  const load = useCallback(() => fetchCourseDetails(courseId), [courseId])
  const { data, loading, retry } = useStudyResource(load)
  const [expanded, setExpanded] = useState([])
  const course = data?.data?.courseDetails
  if (loading) return <StudyNotice title="Course details" loading>Opening the syllabus…</StudyNotice>
  if (!data?.success || course?._id !== courseId || course?.status === "Draft") {
    return <StudyNotice title="Course unavailable" retry={retry}>We couldn’t load this course. It may be unpublished or temporarily offline.</StudyNotice>
  }

  const { instructor, courseContent = [], studentsEnrolled, createdAt } = course
  const instructions = instructionsFor(course.instructions)
  const author = [instructor?.firstName, instructor?.lastName].filter(Boolean).join(" ")
  const count = lessonsFor(course).length
  const category = course.category?.name
  return (
    <article className="lh-study">
      <Link className="lh-link" to={category ? `/catalog/${encodeURIComponent(category)}` : "/catalog"}>← {category || "All courses"}</Link>
      <div className="lh-feature">
        <Cover course={course} />
        <div className="lh-row-copy">
          <h1>{course.courseName}</h1>
          {author && <p>By {author}</p>}
          <p>{ratingText(course)}{Array.isArray(studentsEnrolled) && ` · ${studentsEnrolled.length} enrolled`}</p>
          <strong>{rupees(course.price)}</strong>
        </div>
      </div>
      <CourseActions course={course} />
      <p>{course.description}</p>
      {course.whatWillYouLearn && <><h2>What you’ll learn</h2><p className="lh-lines">{course.whatWillYouLearn}</p></>}
      {instructions.length > 0 && <><h2>Course notes</h2><ul className="lh-list">{instructions.map((item, index) => <li key={index}>{item}</li>)}</ul></>}
      <div className="lh-between">
        <h2>Syllabus</h2>
        {courseContent.length > 0 && <button className="lh-link" onClick={() => setExpanded(expanded.length ? [] : courseContent.map((section) => section._id))}>{expanded.length ? "Collapse all" : "Expand all"}</button>}
      </div>
      <p>{count} {count === 1 ? "lesson" : "lessons"}{data.data.totalDuration && ` · ${data.data.totalDuration}`}</p>
      <div className="lh-register">
        {courseContent.map((section) => {
          const open = expanded.includes(section._id)
          return (
            <section key={section._id}>
              <button className="lh-section" aria-expanded={open} onClick={() => setExpanded(open ? expanded.filter((id) => id !== section._id) : [...expanded, section._id])}>
                {section.sectionName}<span aria-hidden="true">{open ? "−" : "+"}</span>
              </button>
              {open && <ol className="lh-list">{section.subSection?.map((lesson) => <li key={lesson._id}>{lesson.title}</li>)}</ol>}
            </section>
          )
        })}
      </div>
      {author && <><h2>Your instructor</h2><strong>{author}</strong><p>{instructor.additionalDetails?.about}</p></>}
      {createdAt && Number.isFinite(Date.parse(createdAt)) && <p>Created {new Date(createdAt).toLocaleDateString("en-IN", { dateStyle: "long" })}</p>}
    </article>
  )
}
