import { useState } from "react"
import { useSelector } from "react-redux"
import { FiEdit2, FiTrash2 } from "react-icons/fi"
import { Link } from "react-router-dom"
import convertSecondsToDuration from "../../../../utils/secToDurationFrontend"
import { formatDate } from "../../../../services/formatDate"
import { deleteCourse, fetchInstructorCourses } from "../../../../services/operations/courseDetailsAPI"
import ActionDialog from "../ActionDialog"

function duration(course) {
  const seconds = (course.courseContent ?? []).reduce((total, section) =>
    total + (section.subSection || []).reduce((sum, lecture) => sum + (Number(lecture.timeDuration) || 0), 0), 0)
  return convertSecondsToDuration(seconds)
}

export default function CoursesTable({ courses, setCourses }) {
  const { token } = useSelector(state => state.auth)
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState(null)

  async function remove() {
    if (busy || !pending) return
    setBusy(true)
    try {
      await deleteCourse({ courseId: pending._id }, token)
      const result = await fetchInstructorCourses(token)
      if (Array.isArray(result)) setCourses(result)
    } finally {
      setPending(null)
      setBusy(false)
    }
  }

  if (!courses.length) return <p>No courses found.</p>
  return (
    <>
      {courses.map(course => (
        <article className="lh-course-record" key={course._id}>
          <img src={course.thumbnail} alt="" />
          <div>
            <p className="lh-engraving">{course.status} · {duration(course)} · ₹{course.price}</p>
            <h2>{course.courseName}</h2>
            <p className="lh-course-desc">{course.description || course.courseDescription}</p>
            {course.createdAt && <small>Created {formatDate(course.createdAt)}</small>}
            <div className="lh-desk-actions">
              <Link className="lh-soft" to={`/dashboard/edit-course/${course._id}`}>
                <FiEdit2 size={15} /> Edit
              </Link>
              <button type="button" className="lh-danger" disabled={busy} onClick={() => setPending(course)}>
                <FiTrash2 size={15} /> Delete
              </button>
            </div>
          </div>
        </article>
      ))}
      {pending && <ActionDialog busy={busy} modalData={{
        text1: "Delete this course?",
        text2: `“${pending.courseName}” and all its lessons will be permanently removed.`,
        btn1Text: "Delete",
        btn2Text: "Cancel",
        btn1Handler: remove,
        btn2Handler: () => setPending(null),
      }} />}
    </>
  )
}
