import React from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link } from "react-router-dom"
import { removeFromCart } from "../../../../slices/cartSlice"
import { Cover } from "../../ViewCourse/StudyControls"
import { ratingText, rupees } from "../../ViewCourse/study"

export default function RenderCartCourses() {
  const { cart } = useSelector((state) => state.cart)
  const verifying = useSelector((state) => state.course.paymentLoading)
  const dispatch = useDispatch()

  return (
    <div className="lh-register">
      {cart.map((course) => (
        <article className="lh-row" key={course._id}>
          <Cover course={course} />
          <div className="lh-row-copy">
            <Link to={`/courses/${course._id}`}><strong>{course.courseName}</strong></Link>
            {course.category?.name && <span>{course.category.name}</span>}
            <span>{ratingText(course)}</span>
          </div>
          <div className="lh-row-copy">
            <b>{rupees(course.price)}</b>
            <button className="lh-link" type="button" disabled={verifying}
              aria-label={`Remove ${course.courseName} from cart`} onClick={() => dispatch(removeFromCart(course._id))}>
              Remove
            </button>
          </div>
        </article>
      ))}
    </div>
  )
}
