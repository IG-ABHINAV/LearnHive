import React, { useId, useState } from "react"
import { useForm } from "react-hook-form"
import { apiConnector } from "../../services/apiconnector"
import { contactusEndpoint } from "../../services/apis"
import countryCodes from "../../data/countrycode.json"
import "./ContactForm.css"

export default function ContactUsForm() {
  const id = useId()
  const [sent, setSent] = useState(false)
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } =
    useForm({
      defaultValues: { firstname: "", lastname: "", email: "", countrycode: "+91", phoneNo: "", message: "" },
    })

  async function submit(data) {
    setSent(false)
    try {
      const response = await apiConnector("POST", contactusEndpoint.CONTACT_US_API, data)
      if (response.data.success !== true) throw new Error("Delivery not confirmed")
      reset()
      setSent(true)
    } catch (error) {
      const status = error.response?.status
      setError("root", {
        message: status === 400
          ? "Check your contact details and message."
          : status === 503 || status === 404
            ? "Contact email is unavailable right now. Your message hasn’t been sent."
            : "We couldn’t confirm delivery. Your message is still here.",
      })
    }
  }

  return (
    <form className="flex flex-col gap-5 text-ink" onSubmit={handleSubmit(submit)}
      onChange={() => setSent(false)} aria-busy={isSubmitting}>
      <fieldset disabled={isSubmitting} className="flex min-w-0 flex-col gap-5 text-sm font-semibold">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-2">
            First name
            <input className="form-style" autoComplete="given-name" required maxLength={80}
              {...register("firstname", { validate: value => value.trim() !== "" })} />
            {errors.firstname && <span role="alert">Enter your first name.</span>}
          </label>
          <label className="flex flex-col gap-2">
            Last name (optional)
            <input className="form-style" autoComplete="family-name" maxLength={80} {...register("lastname")} />
          </label>
        </div>
        <label className="flex flex-col gap-2">
          Email address
          <input className="form-style" type="email" autoComplete="email" required maxLength={254} {...register("email")} />
        </label>
        <div className="flex flex-col gap-2">
          <label htmlFor={id}>Phone number</label>
          <div className="flex gap-2">
            <select className="form-style" style={{ width: "35%" }} aria-label="Country calling code"
              autoComplete="tel-country-code" {...register("countrycode", { required: true })}>
              {countryCodes.flatMap(({ country, code }) => code.split(", ").map(prefix => (
                <option key={country + prefix} value={prefix}>{prefix} {country}</option>
              )))}
            </select>
            <input id={id} className="form-style min-w-0 flex-1" type="tel" inputMode="numeric"
              autoComplete="tel-national" placeholder="8 to 15 digits" required maxLength={15}
              {...register("phoneNo", { pattern: /^\d{8,15}$/ })} />
          </div>
          {errors.phoneNo && <span role="alert">Use 8 to 15 digits, without the country code.</span>}
        </div>
        <label className="flex flex-col gap-2">
          Message
          <textarea className="form-style" rows={5} required maxLength={4000}
            {...register("message", { validate: value => value.trim() !== "" })} />
          {errors.message && <span role="alert">Enter your message.</span>}
        </label>
        <button type="submit" className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60">
          {isSubmitting ? "Sending…" : "Send message"}
        </button>
      </fieldset>
      {errors.root && <p role="alert">{errors.root.message}</p>}
      {sent && <p role="status">Your message has been sent.</p>}
    </form>
  )
}
