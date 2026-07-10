import React from 'react'
import ContactUsForm from '../../ContactPage/ContactUsForm'

const ContactFormSection = () => {
  return (
    <section className='mx-auto w-full max-w-3xl rounded-[32px] border border-line bg-surface p-6 shadow-card sm:p-10'>
      <p className='section-kicker'>Start a conversation</p>
      <h2 className='mt-4 text-4xl font-semibold text-ink'>Get in touch</h2>
      <p className='mt-3 max-w-xl leading-7 text-ink-soft'>Tell us what you are working toward and we will help you find the right next step.</p>
      <div className='mt-8'>
        <ContactUsForm />
      </div>
    </section>
  )
}

export default ContactFormSection
