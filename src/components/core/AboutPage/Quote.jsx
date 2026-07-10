import React from 'react'
import HighlightText from '../HomePage/HighlightText'
import HiglightText2 from '../HomePage/HiglightText2'
import HighlightText3 from '../HomePage/HighlightText3'
const Quote = () => {
  return (
    <div className='mx-auto max-w-5xl py-5 pb-16 text-center text-2xl font-semibold leading-tight text-ink sm:text-3xl md:pb-20 md:text-4xl'>
      We are passionate about revolutionizing the way we learn. Our innovative platform
      <HighlightText text={"combines technology"}/>
      
        {","}
      <HiglightText2 text={"expertise"}/>
      , and community to create an 
      <HighlightText3 text={"unparalleled educational experience."}/>
    </div>
  )
}

export default Quote
