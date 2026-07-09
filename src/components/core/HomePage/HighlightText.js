import React from 'react'

const HighlightText = ({text}) => {
  return (
    <span className='bg-gradient-to-r from-[#FFB347] via-[#FF7A59] to-[#79C7FF] 
    text-transparent bg-clip-text font-bold'>
        {" "}
        {text}
        
    </span>
  )
}

export default HighlightText
