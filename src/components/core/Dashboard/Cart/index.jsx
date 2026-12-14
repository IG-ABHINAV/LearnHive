import React from "react"
import { useSelector } from "react-redux"
import { Link } from "react-router-dom"
import RenderCartCourses from "./RenderCartCourses"
import RenderTotalAmount from "./RenderTotalAmount"
import "../../ViewCourse/study.css"

export default function Cart() {
  const count = useSelector((state) => state.cart.cart.length)
  return (
    <section className="lh-study">
      <h1>Cart</h1>
      {count ? (
        <>
          <p aria-live="polite">{count} {count === 1 ? "course" : "courses"} in your cart</p>
          <RenderCartCourses />
          <RenderTotalAmount />
        </>
      ) : <p role="status">Your cart is empty.</p>}
      <Link className="lh-link" to="/catalog">Browse courses →</Link>
    </section>
  )
}
