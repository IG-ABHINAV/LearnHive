const express = require("express")
const nodemailer = require("nodemailer")

const router = express.Router()
const emailPattern = /^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/
const text = value => typeof value === "string" ? value.trim() : ""

router.post("/contact", async (req, res) => {
  const input = req.body || {}
  const first = text(input.firstname)
  const last = text(input.lastname)
  const email = text(input.email)
  const message = text(input.message)
  const country = text(input.countrycode)
  const phone = text(input.phoneNo)

  if (!first || first.length > 80 || last.length > 80 || !message || message.length > 4000 ||
      /[\r\n]/.test(first + last) || email.length > 254 || !emailPattern.test(email) ||
      !/^\+?[0-9 -]{1,12}$/.test(country) || !/^\d{8,15}$/.test(phone)) {
    return res.status(400).json({ success: false, message: "Check your contact details and message." })
  }

  const { MAIL_HOST, MAIL_USER, MAIL_PASS, CONTACT_RECEIVER_EMAIL } = process.env
  if (!MAIL_HOST || !MAIL_USER || !MAIL_PASS || !emailPattern.test(CONTACT_RECEIVER_EMAIL || "")) {
    return res.status(503).json({ success: false, message: "Contact email is not configured." })
  }

  try {
    const mail = nodemailer.createTransport({
      host: MAIL_HOST,
      auth: { user: MAIL_USER, pass: MAIL_PASS },
      connectionTimeout: 8000,
      greetingTimeout: 5000,
      socketTimeout: 10000,
    })
    // Never send to a user-supplied recipient or interpret user content as HTML.
    const result = await mail.sendMail({
      from: { name: "LearnHive", address: MAIL_USER },
      to: CONTACT_RECEIVER_EMAIL,
      subject: "LearnHive contact request",
      replyTo: { address: email },
      text: [`Name: ${first} ${last}`.trim(), `Email: ${email}`, `Phone: ${country} ${phone}`, "", message].join("\n"),
    })
    if (!result.accepted?.length) throw new Error("No accepted recipient")
    return res.status(200).json({ success: true, message: "Your message has been sent." })
  } catch {
    return res.status(502).json({ success: false, message: "Unable to send your message. Try again later." })
  }
})

module.exports = router
