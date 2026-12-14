import React, { useCallback } from "react"
import { useSelector } from "react-redux"
import { Link } from "react-router-dom"
import { getUserEnrolledCourses } from "../../../services/operations/profileAPI"
import { Cover, StudyNotice } from "../ViewCourse/StudyControls"
import { lessonsFor, useStudyResource } from "../ViewCourse/study"

function EnrolledRow({ course }) {
  const [first] = lessonsFor(course)
  const percentage = Math.min(100, Math.max(0, Number(course.progressPercentage) || 0))
  return (
    <article className="lh-row">
      <Cover course={course} />
      <div className="lh-row-copy">
        <strong>{course.courseName}</strong>
        {course.totalDuration && <span>{course.totalDuration}</span>}
        {first ? (
          <>
            <progress aria-label={`Progress in ${course.courseName}`} max={100} value={percentage} />
            <span>{percentage}% complete</span>
          </>
        ) : <span>No lessons available yet.</span>}
      </div>
      {first ? (
        <Link className="lh-key" to={first.path} aria-label={`Open ${course.courseName}`}>Open course</Link>
      ) : (
        <Link className="lh-link" to={`/courses/${course._id}`}>Course details</Link>
      )}
    </article>
  )
}

export default function EnrolledCourses() {
  const { token } = useSelector((state) => state.auth)
  const load = useCallback(() => getUserEnrolledCourses(token), [token])
  const { data, loading, retry } = useStudyResource(load)
  if (loading) return <StudyNotice title="My learning" loading>Checking your enrollments…</StudyNotice>
  if (!Array.isArray(data)) return <StudyNotice title="My learning" retry={retry}>We couldn’t load your courses.</StudyNotice>

  return (
    <section className="lh-study">
      <p className="lh-stamp">Enrolled courses</p>
      <h1>My learning</h1>
      {data.length === 0 ? <p>You haven’t enrolled in any courses yet.</p> : (
        <div className="lh-register">
          {data.map((course) => <EnrolledRow key={course._id} course={course} />)}
        </div>
      )}
      <Link className="lh-link" to="/catalog">Browse courses →</Link>
    </section>
  )
}
