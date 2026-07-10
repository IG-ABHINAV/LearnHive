import React from 'react'

const Error = () => {
  return (
    <main className='grid min-h-[calc(100vh-4.5rem)] place-items-center px-4 text-center'>
      <div className='max-w-md rounded-[32px] border border-line bg-surface p-10 shadow-card'>
        <p className='section-kicker'>Lost in the hive</p>
        <h1 className='mt-4 text-4xl font-semibold text-ink'>This page does not exist.</h1>
        <p className='mt-4 leading-7 text-ink-soft'>The link may be outdated, or the page has moved.</p>
      </div>
    </main>
  )
}

export default Error
