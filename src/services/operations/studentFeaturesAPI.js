import { toast } from "react-hot-toast"
import { studentEndpoints } from "../apis"
import { apiConnector } from "../apiconnector"
import rzpLogo from "../../assets/Logo/rzp_logo.png"
import { setPaymentLoading } from "../../slices/courseSlice"
import { resetCart } from "../../slices/cartSlice"

// This is the public checkout identifier. Secrets belong to the server alone.
const key = import.meta.env.VITE_RAZORPAY_KEY?.trim()
export const checkoutConfigured = Boolean(key)

let sdk
let checkoutOpen = false

function loadCheckout() {
  if (window.Razorpay) return Promise.resolve()
  if (!sdk) {
    sdk = new Promise((resolve, reject) => {
      const script = document.createElement("script")
      const fail = () => {
        clearTimeout(timeout)
        script.remove()
        sdk = null
        reject(new Error("Checkout unavailable"))
      }
      const timeout = setTimeout(fail, 15000)
      script.src = "https://checkout.razorpay.com/v1/checkout.js"
      script.onload = () => {
        if (!window.Razorpay) return fail()
        clearTimeout(timeout)
        resolve()
      }
      script.onerror = fail
      document.body.appendChild(script)
    })
  }
  return sdk
}

async function verifyPayment(payment, order, courses, headers, navigate, dispatch) {
  const toastId = toast.loading("Verifying payment…")
  dispatch(setPaymentLoading(true))
  try {
    const response = await apiConnector(
      "POST", studentEndpoints.COURSE_VERIFY_API, { ...payment, courses }, headers
    )
    // Older deployments can return { success: "false" } with HTTP 200.
    if (response.data.success !== true) throw new Error("Payment not verified")
    dispatch(resetCart())
    navigate("/dashboard/enrolled-courses")
    toast.success("Payment verified. You’re enrolled.")
  } catch {
    toast.error("Payment not verified. Check your enrollments before trying again.")
    return
  } finally {
    toast.dismiss(toastId)
    dispatch(setPaymentLoading(false))
  }

  // A receipt failure should not undo a verified enrollment.
  try {
    const receipt = await apiConnector("POST", studentEndpoints.SEND_PAYMENT_SUCCESS_EMAIL_API, {
      orderId: payment.razorpay_order_id,
      paymentId: payment.razorpay_payment_id,
      amount: order.amount,
    }, headers)
    if (receipt.data.success !== true) throw new Error("Receipt failed")
  } catch {
    toast.error("You're enrolled, but we couldn't send your receipt.")
  }
}

export async function buyCourse(token, courses, userDetails, navigate, dispatch) {
  if (checkoutOpen) return
  if (!checkoutConfigured) {
    toast.error("Checkout is not configured. No payment has been started.")
    return
  }
  if (!token || !userDetails || !Array.isArray(courses) || !courses.length || courses.some(id => !id)) {
    toast.error("Sign in and choose a course before checking out.")
    return
  }
  checkoutOpen = true
  const toastId = toast.loading("Opening checkout…")
  const headers = { Authorization: `Bearer ${token}` }
  try {
    await loadCheckout()
    const { data } = await apiConnector("POST", studentEndpoints.COURSE_PAYMENT_API, { courses }, headers)
    const order = data.message
    if (data.success !== true || !order?.id || !order.currency || !(Number(order.amount) > 0)) {
      throw new Error("Order unavailable")
    }
    let verifying = false
    const checkout = new window.Razorpay({
      key,
      currency: order.currency,
      amount: order.amount,
      order_id: order.id,
      name: "LearnHive",
      description: "Course enrollment",
      image: rzpLogo,
      prefill: { name: userDetails.firstName, email: userDetails.email },
      modal: { ondismiss: () => { if (!verifying) checkoutOpen = false } },
      handler: async payment => {
        if (verifying) return
        verifying = true
        try {
          await verifyPayment(payment, order, courses, headers, navigate, dispatch)
        } finally {
          checkoutOpen = false
        }
      },
    })
    checkout.on("payment.failed", () => toast.error("Payment failed. No enrollment was confirmed."))
    checkout.open()
  } catch {
    checkoutOpen = false
    toast.error("Couldn’t open checkout. Try again later.")
  } finally {
    toast.dismiss(toastId)
  }
}
