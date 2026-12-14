import { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { Link } from "react-router-dom"
import { fetchInstructorCourses } from "../../../services/operations/courseDetailsAPI"
import { getInstructorData } from "../../../services/operations/profileAPI"
import InstructorChart from "./InstructorDashboard/InstructorChart"

export default function Instructor() {
  const { token } = useSelector(state => state.auth)
  const { user } = useSelector(state => state.profile)
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)
  const [courses, setCourses] = useState(null)

  useEffect(() => {
    let current = true
    Promise.allSettled([getInstructorData(token), fetchInstructorCourses(token)]).then(([report, list]) => {
      if (!current) return
      setData(Array.isArray(report.value) ? report.value : null)
      setCourses(Array.isArray(list.value) ? list.value : null)
      setLoading(false)
    })
    return () => { current = false }
  }, [token])

  const total = key => data?.reduce((sum, item) => sum + (Number(item[key]) || 0), 0)
  const income = total("totalAmountGenerated")
  const students = total("totalStudentsEnrolled")

  return (
    <section>
      <header className="lh-desk-title">
        <h1>Teaching studio</h1>
        <Link className="lh-clay" to="/dashboard/add-course">Add course</Link>
      </header>
      {loading ? <p role="status">Loading your courses…</p>
        : !courses ? <p role="alert">Couldn’t load your courses. Reopen this workspace to try again.</p>
        : courses.length === 0 ? <p>You haven’t created any courses yet, {user?.firstName || "instructor"}.</p>
        : <>
          <dl className="lh-metrics">
            <div><dt>Courses</dt><dd>{courses.length}</dd></div>
            <div><dt>Students</dt><dd>{students ?? "—"}</dd></div>
            <div><dt>Income</dt><dd>{data ? "₹" + income.toLocaleString("en-IN") : "—"}</dd></div>
          </dl>
          {income > 0 || students > 0
            ? <InstructorChart courses={data} />
            : <p>{data ? "Your chart will appear once students enrol." : "Course statistics are unavailable."}</p>}
          <section className="lh-desk-section">
            <div className="lh-desk-title">
              <h2>Your courses</h2>
              <Link className="lh-soft" to="/dashboard/my-courses">View all</Link>
            </div>
            {courses.slice(0, 3).map(course => (
              <div key={course._id} className="lh-course-preview">
                <img src={course.thumbnail} alt="" />
                <div><strong>{course.courseName}</strong>
                  <p>{course.studentsEnrolled?.length ?? 0} students · ₹{course.price}</p>
                </div>
              </div>
            ))}
          </section>
        </>}
    </section>
  )
}
