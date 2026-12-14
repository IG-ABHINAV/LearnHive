import RenderSteps from "./RenderSteps"

export default function AddCourse() {
  return (
    <section>
      <h1>Add course</h1>
      <details className="lh-course-tips">
        <summary>Course upload tips</summary>
        <ul>
          <li>Use a 16:9 thumbnail, ideally 1024 × 576 pixels.</li>
          <li>Set a price or enter 0 for a free course.</li>
          <li>In the builder, add at least one video lecture per section.</li>
          <li>Keep the course as a draft until you’re ready to publish.</li>
        </ul>
      </details>
      <RenderSteps />
    </section>
  )
}
