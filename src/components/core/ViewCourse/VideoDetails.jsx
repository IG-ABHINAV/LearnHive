import React, { useRef, useState } from "react"
import { useDispatch, useSelector, useStore } from "react-redux"
import { Link, useParams } from "react-router-dom"
import { markLectureAsComplete } from "../../../services/operations/courseDetailsAPI"
import { updateCompletedLectures } from "../../../slices/viewCourseSlice"
import { lessonsFor } from "./study"
import { QuietTimer } from "../../../hive/StudyStation.mjs"
import { Notebook } from "../../../hive/StudyNotebook.mjs"

function Projection({ course, lesson }) {
  const video = useRef(null)
  const [ended, setEnded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)
  const token = useSelector((state) => state.auth.token)
  const userId = useSelector((state) => state.profile.user?._id)
  const completed = useSelector((state) => state.viewCourse.completedLectures.includes(lesson._id))
  const dispatch = useDispatch()
  const store = useStore()

  async function complete() {
    if (!ended || saving || completed) return
    setSaving(true)
    setError(false)
    try {
      const saved = await markLectureAsComplete({ courseId: course._id, subSectionId: lesson._id }, token)
      const { auth, viewCourse } = store.getState()
      if (!saved) setError(true)
      else if (auth.token === token && viewCourse.courseEntireData === course &&
        !viewCourse.completedLectures.includes(lesson._id)) {
        dispatch(updateCompletedLectures(lesson._id))
      }
    } catch {
      setError(true)
    } finally {
      setSaving(false)
    }
  }

  function replay() {
    video.current.currentTime = 0
    video.current.play().catch(() => setFailed(true))
  }

  if (!lesson.videoUrl) return <p role="status">This lesson doesn’t have a video yet.</p>
  return (
    <>
      <div className="lh-projection">
        <video ref={video} controls playsInline preload="metadata" poster={course.thumbnail || undefined}
          src={lesson.videoUrl} aria-label={lesson.title || "Lesson video"}
          onEnded={() => setEnded(true)} onPlay={() => setEnded(false)} onError={() => setFailed(true)}>
          {lesson.captionsUrl && <track kind="captions" src={lesson.captionsUrl} srcLang={lesson.language || "en"} label="Captions" />}
        </video>
        {failed && <p role="alert">The video couldn’t play.
          {" "}<button className="lh-key lh-alt" onClick={() => { setFailed(false); video.current.load() }}>Retry video</button>
        </p>}
      </div>
      {token && userId && <Notebook userId={userId} course={course} lesson={lesson} video={video} />}
      {completed && <p role="status">✓ Lesson completed</p>}
      {ended && (
        <div className="lh-actions">
          {!completed && <button className="lh-key" disabled={saving} onClick={complete}>
            {saving ? "Saving progress…" : "Mark as completed"}
          </button>}
          <button className="lh-key lh-alt" onClick={replay}>Rewatch</button>
        </div>
      )}
      {error && <p role="alert">Your progress wasn’t saved. Please try again.</p>}
    </>
  )
}

export default function VideoDetails() {
  const { sectionId, subSectionId } = useParams()
  const course = useSelector((state) => state.viewCourse.courseEntireData)
  const lessons = lessonsFor(course)
  const index = lessons.findIndex((entry) => entry.sectionId === sectionId && entry.lesson._id === subSectionId)
  if (index < 0) return (
    <>
      <h1>Lesson unavailable</h1>
      <p role="alert">{lessons.length ? "Choose another lesson from the course below." : "There are no lessons available in this course yet."}</p>
    </>
  )
  const { lesson } = lessons[index]
  return (
    <article>
      <p className="lh-stamp">Lesson {index + 1} of {lessons.length}</p>
      <h1>{lesson.title}</h1>
      <Projection key={lesson._id} course={course} lesson={lesson} />
      <QuietTimer key={"focus:" + lesson._id} name={lesson.title || "Current lesson"} />
      {lessons.length > 1 && (
        <nav className="lh-actions" aria-label="Lesson navigation">
          {index > 0 && <Link className="lh-key lh-alt" to={lessons[index - 1].path}>← Previous</Link>}
          {index + 1 < lessons.length && <Link className="lh-key" to={lessons[index + 1].path}>Next lesson →</Link>}
        </nav>
      )}
      {lesson.description && <p className="lh-lines">{lesson.description}</p>}
    </article>
  )
}
