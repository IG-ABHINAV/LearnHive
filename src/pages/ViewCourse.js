import React, { useCallback, useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link, Outlet, useParams } from "react-router-dom"
import { getFullDetailsOfCourse } from "../services/operations/courseDetailsAPI"
import {
  setCompletedLectures, setCourseSectionData, setEntireCourseData, setTotalNoOfLectures,
} from "../slices/viewCourseSlice"
import VideoDetailsSidebar from "../components/core/ViewCourse/VideoDetailsSidebar"
import CourseReviewModal from "../components/core/ViewCourse/CourseReviewModal"
import { isEnrolled, lessonsFor, useStudyResource } from "../components/core/ViewCourse/study"
import { StudyNotice } from "../components/core/ViewCourse/StudyControls"

export default function ViewCourse() {
  const { courseId } = useParams()
  const { token } = useSelector((state) => state.auth)
  const userId = useSelector((state) => state.profile.user?._id)
  const load = useCallback(() => getFullDetailsOfCourse(courseId, token), [courseId, token])
  const { data, loading, retry } = useStudyResource(load)
  const activeCourse = useSelector((state) => state.viewCourse.courseEntireData)
  const dispatch = useDispatch()
  const [reviewModal, setReviewModal] = useState(false)
  const course = data?.courseDetails
  const allowed = course?._id === courseId && isEnrolled(course, userId)

  useEffect(() => {
    if (!allowed) return
    const lessons = lessonsFor(course)
    const ids = new Set(lessons.map(({ lesson }) => lesson._id))
    const completed = Array.isArray(data.completedVideos) ? data.completedVideos.filter((id) => ids.has(id)) : []
    dispatch(setCourseSectionData(course.courseContent || []))
    dispatch(setCompletedLectures([...new Set(completed)]))
    dispatch(setTotalNoOfLectures(lessons.length))
    dispatch(setEntireCourseData(course))
    return () => {
      dispatch(setCourseSectionData([]))
      dispatch(setEntireCourseData([]))
      dispatch(setCompletedLectures([]))
      dispatch(setTotalNoOfLectures(0))
    }
  }, [allowed, course, data, dispatch])

  if (loading || (allowed && activeCourse !== course)) {
    return <StudyNotice title="Lesson theatre" loading>Preparing your lesson…</StudyNotice>
  }
  if (!course || course._id !== courseId || !allowed) {
    return (
      <StudyNotice title="Lesson unavailable" retry={retry}>
        <p>{course && !allowed ? "This course isn’t in your enrollments." : "We couldn’t open this course."}</p>
        <Link className="lh-link" to="/dashboard/enrolled-courses">My learning</Link>
      </StudyNotice>
    )
  }

  return (
    <section className="lh-study">
      <div className="lh-between">
        <Link className="lh-link" to="/dashboard/enrolled-courses">← My learning</Link>
        <button className="lh-link" onClick={() => setReviewModal(true)} aria-haspopup="dialog">Add review</button>
      </div>
      <Outlet />
      <VideoDetailsSidebar />
      {reviewModal && <CourseReviewModal setReviewModal={setReviewModal} />}
    </section>
  )
}
