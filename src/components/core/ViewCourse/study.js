import { useEffect, useState } from "react"

// A late result from the previous route or session must never replace this one.
export function useStudyResource(load) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(null)
  useEffect(() => {
    let active = true
    const settle = (data) => {
      if (active) setResult({ load, attempt, data })
    }
    load().then(settle, () => settle(null))
    return () => { active = false }
  }, [load, attempt])
  const loading = result?.load !== load || result?.attempt !== attempt
  return {
    loading,
    data: loading ? null : result.data,
    retry: () => setAttempt((current) => current + 1),
  }
}

export function lessonsFor(course) {
  return (course?.courseContent || []).flatMap((section) =>
    section?._id && Array.isArray(section.subSection)
      ? section.subSection.filter((lesson) => lesson?._id).map((lesson) => ({
          sectionId: section._id,
          lesson,
          path: `/view-course/${course._id}/section/${section._id}/sub-section/${lesson._id}`,
        }))
      : []
  )
}

export function isEnrolled(course, userId) {
  return Boolean(userId && course?.studentsEnrolled?.some((entry) => (entry?._id || entry) === userId))
}

export function amount(value) {
  if (value == null || String(value).trim() === "") return null
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? number : null
}

export function rupees(value) {
  const price = amount(value)
  return price == null ? "Price unavailable" : "₹" + price.toLocaleString("en-IN", { maximumFractionDigits: 2 })
}

export function ratingText(course) {
  const ratings = (course?.ratingAndReviews || []).map((entry) => Number(entry?.rating))
    .filter((value) => value > 0 && value <= 5)
  if (!ratings.length) return "Not yet rated"
  const average = ratings.reduce((total, current) => total + current, 0) / ratings.length
  return `★ ${average.toFixed(1)} · ${ratings.length} ${ratings.length === 1 ? "review" : "reviews"}`
}
