import { useEffect, useState } from "react"
import { VscAdd } from "react-icons/vsc"
import { useSelector, useDispatch } from "react-redux"
import { Link } from "react-router-dom"
import { resetCourseState } from "../../../slices/courseSlice"
import { fetchInstructorCourses } from "../../../services/operations/courseDetailsAPI"
import CoursesTable from "./InstructorCourses/CoursesTable"

export default function MyCourses() {
  const { token } = useSelector(state => state.auth)
  const [courses, setCourses] = useState(null)
  const dispatch = useDispatch()

  useEffect(() => {
    let current = true
    fetchInstructorCourses(token).then(result => {
      if (current) setCourses(Array.isArray(result) ? result : [])
    })
    return () => { current = false }
  }, [token])

  return (
    <section>
      <header className="lh-desk-title">
        <h1>My courses</h1>
        <Link className="lh-clay" to="/dashboard/add-course" onClick={() => dispatch(resetCourseState())}>
          <VscAdd /> Add course
        </Link>
      </header>
      {courses ? <CoursesTable courses={courses} setCourses={setCourses} /> : <p role="status">Loading your courses…</p>}
    </section>
  )
}
