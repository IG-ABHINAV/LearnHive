import { useSelector } from "react-redux"
import { FiCheck } from "react-icons/fi"
import CourseBuilderForm from "./CourseBuilder/CourseBuilderForm"
import CourseInformationForm from "./CourseInformation/CourseInformationForm"
import PublishCourse from "./PublishCourse"

const steps = ["Course information", "Course builder", "Publish"]

export default function RenderSteps() {
  const { step } = useSelector(state => state.course)
  return (
    <>
      <ol className="lh-course-steps" aria-label="Course creation progress">
        {steps.map((title, index) => (
          <li key={title} aria-current={step === index + 1 ? "step" : undefined}>
            <span>{step > index + 1 ? <FiCheck aria-label="Completed" /> : index + 1}</span>
            {title}
          </li>
        ))}
      </ol>
      {step === 1 && <CourseInformationForm />}
      {step === 2 && <CourseBuilderForm />}
      {step === 3 && <PublishCourse />}
    </>
  )
}
