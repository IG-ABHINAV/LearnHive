import React from "react"
import { useSelector } from "react-redux"
import { Link, useParams } from "react-router-dom"
import { lessonsFor } from "./study"

export default function VideoDetailsSidebar() {
  const { sectionId, subSectionId } = useParams()
  const { courseSectionData, courseEntireData, totalNoOfLectures, completedLectures } =
    useSelector((state) => state.viewCourse)
  const completed = new Set(completedLectures)

  return (
    <nav aria-label="Course lessons">
      <h2>{courseEntireData.courseName}</h2>
      <p aria-live="polite">{completed.size} of {totalNoOfLectures} lessons completed</p>
      {totalNoOfLectures > 0 && <progress max={totalNoOfLectures} value={completed.size} aria-label="Course progress" />}
      <div className="lh-register" key={sectionId}>
        {courseSectionData.map((section) => {
          const items = lessonsFor({ _id: courseEntireData._id, courseContent: [section] })
          if (!items.length) return null
          return (
            <details key={section._id} open={sectionId === section._id}>
              <summary>{section.sectionName} ({items.length})</summary>
              {items.map(({ path, lesson }) => (
                <Link key={lesson._id} to={path} className="lh-lesson"
                  aria-current={section._id === sectionId && lesson._id === subSectionId ? "page" : undefined}>
                  <span aria-hidden="true">{completed.has(lesson._id) ? "✓" : "▷"}</span>
                  {lesson.title}{completed.has(lesson._id) && <span className="sr-only">, completed</span>}
                </Link>
              ))}
            </details>
          )
        })}
      </div>
    </nav>
  )
}
