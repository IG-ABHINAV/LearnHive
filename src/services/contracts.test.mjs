// Run from the project root: node --test src/services/contracts.test.mjs
// No real credentials, network calls, checkout SDK, database or email service.
import test from "node:test"
import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"
import { build } from "esbuild"

const require = createRequire(import.meta.url)
const serverRequire = createRequire(new URL("../../Server/index.js", import.meta.url))
// Guard against accidentally falling through to a real transport in any test.
test.beforeEach(t => {
  t.mock.method(require("node:net").Socket.prototype, "connect", () => {
    throw new Error("External transport disabled in contract tests")
  })
})
const root = fileURLToPath(new URL(".", import.meta.url))
const user = { _id: "learner", firstName: "Demo", accountType: "Student", email: "demo@example.invalid" }
const course = { _id: "sample-course", courseName: "Lecture one" }

async function client(key = "") {
  const { outputFiles } = await build({
    stdin: {
      resolveDir: root,
      contents: `
        export * from './apiconnector'
        export * from './operations/authAPI'
        export * from './operations/profileAPI'
        export * from './operations/courseDetailsAPI'
        export * from './operations/studentFeaturesAPI'
      `,
    },
    bundle: true, platform: "node", format: "cjs", write: false, packages: "external",
    define: { "import.meta.env": JSON.stringify({ VITE_RAZORPAY_KEY: key }) },
    loader: { ".png": "empty" },
  })
  const calls = []
  const actions = []
  const pages = []
  const stored = new Map()
  const storage = { getItem: k => stored.get(k), setItem: (k, v) => stored.set(k, v), removeItem: k => stored.delete(k) }
  const toast = { loading() {}, dismiss() {}, success() {}, error() {} }
  const localRequire = name => name === "react-hot-toast" ? { toast } : require(name)
  const module = { exports: {} }
  const checkout = {}
  const browser = {
    Razorpay: class {
      constructor(options) { checkout.options = options }
      on() {}
      open() { checkout.opened = true }
    },
  }
  // Isolate the same client modules Vite bundles, with storage and the SDK in memory.
  new Function("require", "module", "exports", "localStorage", "window", outputFiles[0].text)(
    localRequire, module, module.exports, storage, browser
  )
  const api = module.exports
  const responses = []
  api.axiosInstance.defaults.adapter = async config => {
    calls.push([config.method, config.url, config.data ? JSON.parse(config.data) : null, config.headers.Authorization])
    const data = responses.shift()
    if (data instanceof Error) throw data
    return { data, config, status: 200, headers: {} }
  }
  return { api, calls, actions, pages, stored, checkout, responses,
    dispatch: action => actions.push(action), navigate: path => pages.push(path) }
}

test("login, signed-in course, profile, progress, rating and instructor API contracts", async () => {
  const { api, calls, responses, stored, pages, navigate, dispatch } = await client()
  responses.push(
    { success: true, existingUser: user, token: "test-session" },
    { success: true, userDetails: { ...user, password: "omitted" } },
    { success: true, data: [course] },
    { success: true, data: { courseDetails: course, completedVideos: [] } },
    { success: false, message: "Video already completed" },
    { success: true, message: "Course Progress Updated Successfully" },
    { success: true },
    { success: true, data: { _id: "section" } }
  )
  await api.login(user.email, "test", navigate)(dispatch)
  assert.deepEqual(pages, ["/dashboard/my-profile"])
  const token = JSON.parse(stored.get("token"))
  await api.getUserDetails(token, navigate)(dispatch)
  assert.deepEqual(JSON.parse(stored.get("user")), user)
  assert.deepEqual(await api.getUserEnrolledCourses(token), [course])
  assert.deepEqual((await api.getFullDetailsOfCourse(course._id, token)).courseDetails, course)
  const lecture = { courseId: course._id, subSectionId: "lecture" }
  assert.equal(await api.markLectureAsComplete(lecture, token), false)
  assert.equal(await api.markLectureAsComplete(lecture, token), true)
  assert.equal(await api.createRating({ courseId: course._id, rating: 5 }, token), true)
  assert.deepEqual(await api.updateSubSection({ sectionId: "section" }, "test-instructor"), { _id: "section" })
  assert.deepEqual(calls.map(([method, path]) => [method, path]), [
    ["post", "/api/v1/auth/login"], ["get", "/api/v1/profile/getUserDetails"],
    ["get", "/api/v1/profile/getEnrolledCourses"], ["post", "/api/v1/course/getFullCourseDetails"],
    ["post", "/api/v1/course/updateCourseProgress"], ["post", "/api/v1/course/updateCourseProgress"],
    ["post", "/api/v1/course/createRating"], ["post", "/api/v1/course/updateSubSection"],
  ])
  assert.equal(calls[0][3], undefined)
  assert.ok(calls.slice(1, 7).every(call => call[3] === "Bearer test-session"))
  assert.equal(calls[7][3], "Bearer test-instructor")
  assert.deepEqual(calls[3][2], { courseId: course._id })
})

test("offline, HTML fallback and unconfigured checkout never report success", async () => {
  const { api, responses, calls, navigate, dispatch, pages, checkout } = await client()
  responses.push("<html/>", new Error("Offline"), new Error("Offline"))
  assert.equal((await api.fetchCourseDetails(course._id)).success, false)
  assert.equal(await api.getFullDetailsOfCourse(course._id, "test"), null)
  assert.equal(await api.getUserEnrolledCourses("test"), null)
  await api.buyCourse("test", [course._id], user, navigate, dispatch)
  assert.equal(calls.length, 3)
  assert.equal(checkout.opened, undefined)
  assert.deepEqual(pages, [])
})

for (const success of [true, false, "false"]) {
  test(`mock checkout requires explicit verification: ${JSON.stringify(success)}`, async () => {
    const { api, responses, calls, actions, navigate, dispatch, pages, checkout } = await client("test-public-id")
    responses.push({ success: true, message: { id: "order", amount: 100, currency: "INR" } }, { success }, { success: true })
    await api.buyCourse("test", [course._id], user, navigate, dispatch)
    assert.equal(checkout.opened, true)
    assert.equal(checkout.options.key, "test-public-id")
    assert.deepEqual(calls[0], ["post", "/api/v1/payment/capturePayment", { courses: [course._id] }, "Bearer test"])
    const payment = { razorpay_order_id: "order", razorpay_payment_id: "payment", razorpay_signature: "mock" }
    await checkout.options.handler(payment)
    assert.deepEqual(calls[1], ["post", "/api/v1/payment/verifyPayment", { ...payment, courses: [course._id] }, "Bearer test"])
    assert.equal(calls.length, success === true ? 3 : 2)
    if (success === true) assert.equal(calls[2][1], "/api/v1/payment/sendPaymentSuccessEmail")
    assert.deepEqual(pages, success === true ? ["/dashboard/enrolled-courses"] : [])
    assert.equal(actions.some(action => action.type === "cart/resetCart"), success === true)
    assert.equal(actions.at(-1).payload, false)
  })
}

function responseRecorder() {
  return { status(code) { this.code = code; return this }, json(data) { this.data = data } }
}

test("catalog awaits the public projection and does not serialize a Promise", async t => {
  t.mock.method(serverRequire("dotenv"), "config", () => ({}))
  const Course = require("../../Server/models/Course")
  const { showAllCourses } = require("../../Server/controllers/Course")
  const populates = []
  let query
  t.mock.method(Course, "find", (filter, projection) => {
    query = { filter, projection }
    return {
      populate(...args) { populates.push(args); return this },
      async exec() { return [course] },
    }
  })
  const res = responseRecorder()
  await showAllCourses({}, res)
  assert.equal(res.code, 200)
  assert.deepEqual(res.data.data, [course])
  assert.deepEqual(query.filter, { $or: [{ status: "Published" }, { status: { $exists: false } }] })
  assert.equal(query.projection.studentsEnrolled, undefined)
  assert.deepEqual(populates, [["instructor", "firstName lastName -_id"], ["ratingAndReviews", "rating -_id"]])
})

test("contact rejects invalid data, unconfigured mail, and unconfirmed delivery", async t => {
  // No SMTP credentials or external requests. The transport is stubbed before invocation.
  let mail
  let accepted = []
  t.mock.method(serverRequire("nodemailer"), "createTransport", () => ({
    async sendMail(options) { mail = options; return { accepted } },
  }))
  const router = require("../../Server/routes/Contact")
  const send = router.stack.find(layer => layer.route.path === "/contact").route.stack[0].handle
  const payload = {
    firstname: "Demo", email: user.email, countrycode: "+91",
    phoneNo: "0000000000", message: "Hello <team>", to: "ignored@example.invalid",
  }
  const res = responseRecorder()
  await send({ body: {} }, res)
  assert.equal(res.code, 400)
  delete process.env.CONTACT_RECEIVER_EMAIL
  await send({ body: payload }, res)
  assert.equal(res.code, 503)
  assert.equal(mail, undefined)
  Object.assign(process.env, {
    CONTACT_RECEIVER_EMAIL: "inbox@example.invalid", MAIL_HOST: "smtp.example.invalid",
    MAIL_USER: "sender@example.invalid", MAIL_PASS: "test-only",
  })
  await send({ body: payload }, res)
  assert.equal(res.code, 502)
  accepted = ["inbox@example.invalid"]
  await send({ body: payload }, res)
  assert.equal(res.code, 200)
  assert.equal(mail.to, "inbox@example.invalid")
  assert.equal(mail.html, undefined)
  assert.match(mail.text, /Hello <team>/)
})

test("payment receipt controller terminates success and delivery-failure responses", async t => {
  t.mock.method(serverRequire("dotenv"), "config", () => ({}))
  t.mock.method(require("../../Server/models/User"), "findById", async () => user)
  let delivery = { accepted: [user.email] }
  t.mock.method(serverRequire("nodemailer"), "createTransport", () => ({ sendMail: async () => delivery }))
  const { sendPaymentSuccessEmail } = require("../../Server/controllers/Payments")
  const request = { user: { id: user._id }, body: { orderId: "order", paymentId: "payment", amount: 100 } }
  const res = responseRecorder()
  await sendPaymentSuccessEmail(request, res)
  assert.equal(res.code, 200)
  delivery = null
  await sendPaymentSuccessEmail(request, res)
  assert.equal(res.code, 502)
})
