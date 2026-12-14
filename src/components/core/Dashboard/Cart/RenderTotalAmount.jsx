import React from "react"
import { useSelector } from "react-redux"
import { Checkout } from "../../ViewCourse/StudyControls"
import { amount, rupees } from "../../ViewCourse/study"

export default function RenderTotalAmount() {
  const { cart, total } = useSelector((state) => state.cart)
  const prices = cart.map((course) => amount(course.price))
  const valid = prices.every((price) => price != null) && amount(total) !== null &&
    Math.abs(prices.reduce((sum, price) => sum + price, 0) - Number(total)) < 0.005
  if (!valid) return <p role="alert">The cart total couldn’t be verified. Remove the affected course and add it again.</p>
  return (
    <div className="lh-between">
      <strong className="lh-total">Total: {rupees(total)}</strong>
      <Checkout courseIds={cart.map((course) => course._id)} />
    </div>
  )
}
