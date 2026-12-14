import React, { useCallback, useState } from "react"
import { Link, useParams, useSearchParams } from "react-router-dom"
import { apiConnector } from "../services/apiconnector"
import { categories, catalogData } from "../services/apis"
import { demoTracks, getDemoCatalog } from "../data/demo-tracks"
import { Cover, StudyNotice } from "../components/core/ViewCourse/StudyControls"
import { ratingText, rupees, useStudyResource } from "../components/core/ViewCourse/study"

const slug = (name) => name.trim().toLowerCase().replace(/\s+/g, "-")

const exercises = {
  "Web Development": "Build a timetable that works on a phone and a desktop.",
  "Data Science": "Chart a week of temperatures and explain one unexpected reading.",
  DevOps: "Sketch the steps from a local change to a tested release.",
  "UI UX Design": "Redraw a sign-up form so you can complete it with one hand.",
  "Product Management": "Choose one way to measure whether learners finish a lesson.",
  Cybersecurity: "Write a short account recovery checklist for a new phone.",
  "Mobile Development": "Design a reading list that still opens without a connection.",
  "Career Skills": "Describe a project decision and the trade-off you made.",
}

function SampleTrack({ track }) {
  const { name, selectedCourses } = getDemoCatalog(track.name)
  const prompts = [
    "Name the person you are making this for and one constraint they face.",
    exercises[name],
    "Show your first attempt next to your revision. Explain what changed and why.",
  ]
  return (
    <section className="lh-study">
      <Link to="/catalog" className="lh-link">← All courses</Link>
      <p className="lh-stamp">Sample track</p>
      <h1>{name}</h1>
      <p>Try a practice brief below. These examples don’t require enrollment or save progress.</p>
      <div className="lh-register">
        {selectedCourses.course.map((course, index) => (
          <details key={course._id} open={index === 0}>
            <summary><span className="lh-mark" aria-hidden="true">0{index + 1}</span>{course.courseName}</summary>
            <p>{prompts[index]}</p>
          </details>
        ))}
      </div>
      <Link className="lh-link" to={`/catalog/${encodeURIComponent(name)}`}>Check live availability →</Link>
    </section>
  )
}

function CourseRows({ courses }) {
  return (
    <div className="lh-register">
      {courses.map((course) => (
        <Link className="lh-row" key={course._id} to={`/courses/${course._id}`}>
          <Cover course={course} />
          <span className="lh-row-copy">
            <strong>{course.courseName}</strong>
            {course.instructor?.firstName && <span>{course.instructor.firstName} {course.instructor.lastName}</span>}
            <span>{ratingText(course)}</span>
          </span>
          <b>{rupees(course.price)} <span aria-hidden="true">›</span></b>
        </Link>
      ))}
    </div>
  )
}

function LiveTrack({ name, sample }) {
  const [sort, setSort] = useState("popular")
  const load = useCallback(async () => {
    const response = await apiConnector("GET", categories.CATEGORIES_API)
    if (!response?.data?.success || !Array.isArray(response.data.data)) return null
    const category = response.data.data.find((item) => item?.name && slug(item.name) === slug(name))
    if (!category?._id) return { unavailable: true }
    try {
      const { data } = await apiConnector("POST", catalogData.CATALOGPAGEDATA_API, { categoryId: category._id })
      return data?.success && Array.isArray(data.selectedCourses?.course) ? data : null
    } catch (error) {
      if (error.response?.status === 404 && error.response.data?.message?.startsWith("No courses found")) {
        return { name: category.name, selectedCourses: { course: [] } }
      }
      throw error
    }
  }, [name])
  const { loading, data, retry } = useStudyResource(load)

  if (loading) return <StudyNotice title="Courses" loading>Opening this track…</StudyNotice>
  if (!data || data.unavailable) return (
    <StudyNotice title="Courses" retry={retry}>
      <p>{data?.unavailable ? "This track isn’t listed in the catalog." : "The live course list couldn’t be loaded."}</p>
      {sample && <Link className="lh-link" to="?sample=1">Try the sample track</Link>}
    </StudyNotice>
  )

  const courses = data.selectedCourses.course.filter((course) => course?._id)
  const byEnrollments = (a, b) => (b.studentsEnrolled?.length || 0) - (a.studentsEnrolled?.length || 0)
  const byDate = (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
  const other = data.differentCourses?.course?.filter((course) => course?._id) || []
  const best = data.mostSellingCourses?.filter((course) => course?._id).slice(0, 4) || []

  return (
    <section className="lh-study">
      <Link to="/catalog" className="lh-link">← All courses</Link>
      <h1>{data.name || data.selectedCourses.name}</h1>
      {data.description && <p>{data.description}</p>}
      {!courses.length ? <p role="status">No published courses in this track yet.</p> : (
        <>
          <div className="lh-actions" role="group" aria-label="Sort courses">
            <button className="lh-key" aria-pressed={sort === "popular"} onClick={() => setSort("popular")}>Most popular</button>
            <button className="lh-key" aria-pressed={sort === "new"} onClick={() => setSort("new")}>Newest</button>
          </div>
          <CourseRows courses={courses.sort(sort === "new" ? byDate : byEnrollments)} />
        </>
      )}
      {other.length > 0 && <><h2>Also in {data.differentCourses.name}</h2><CourseRows courses={other} /></>}
      {best.length > 0 && <><h2>Best sellers</h2><CourseRows courses={best} /></>}
    </section>
  )
}

export default function Catalog() {
  const { catalogName = "" } = useParams()
  const [search] = useSearchParams()
  const sample = demoTracks.find((track) => slug(track.name) === slug(catalogName))
  if (search.get("sample") === "1") {
    return sample ? <SampleTrack key={sample.name} track={sample} /> : <StudyNotice title="Sample unavailable">Choose a track from the catalog.</StudyNotice>
  }
  return <LiveTrack key={catalogName} name={catalogName} sample={sample} />
}
