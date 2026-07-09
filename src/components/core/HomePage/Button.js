import React from 'react'
import {Link} from "react-router-dom"

const Button = ({children, active, linkto}) => {
  return (
    <Link to={linkto}>

        <div className={`text-center text-[13px] sm:text-[16px] px-6 py-3 rounded-full border font-bold transition-all duration-200
        ${
          active
            ? "border-[#FFB347] bg-[#FFB347] text-richblack-900 shadow-[6px_6px_0px_0px_rgba(255,122,89,0.72)] hover:-translate-y-0.5 hover:-translate-x-0.5 hover:shadow-[8px_8px_0px_0px_rgba(255,122,89,0.72)]"
            : "border-richblack-600 bg-richblack-800 text-richblack-5 shadow-[6px_6px_0px_0px_rgba(7,18,28,0.45)] hover:border-[#79C7FF] hover:text-[#79C7FF]"
        }
        `}>
            {children}
        </div>

    </Link>
  )
}

export default Button
