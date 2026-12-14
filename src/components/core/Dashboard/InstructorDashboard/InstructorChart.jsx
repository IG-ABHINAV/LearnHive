import { useState } from "react"
import { Pie } from "react-chartjs-2"
import { ArcElement, Chart } from "chart.js"

Chart.register(ArcElement)
const palette = ["#9d3f1b", "#416251", "#d89a3c", "#754539", "#657b86", "#cc6c41"]

export default function InstructorChart({ courses }) {
  const [mode, setMode] = useState("Students")
  const values = courses.map(course => Number(mode === "Students"
    ? course.totalStudentsEnrolled : course.totalAmountGenerated) || 0)
  const colors = courses.map((_, i) => palette[i % palette.length])

  return (
    <section className="lh-desk-section">
      <div className="lh-desk-actions">
        {["Students", "Income"].map(choice => (
          <button key={choice} className={mode === choice ? "lh-clay" : "lh-soft"}
            type="button" aria-pressed={mode === choice} onClick={() => setMode(choice)}>{choice}</button>
        ))}
      </div>
      <div className="lh-report">
        {values.some(value => value > 0) && <div className="lh-pie" aria-hidden="true">
          <Pie data={{
            labels: courses.map(item => item.courseName),
            datasets: [{ data: values, backgroundColor: colors, borderColor: "#ffebc7" }],
          }} options={{ maintainAspectRatio: false, animation: false }} />
        </div>}
        <dl aria-label={mode + " by course"}>
          {courses.map((course, i) => (
            <div key={course._id || i}>
              <dt><span style={{ backgroundColor: colors[i] }} />{course.courseName}</dt>
              <dd>{mode === "Income" && "₹"}{values[i].toLocaleString("en-IN")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
