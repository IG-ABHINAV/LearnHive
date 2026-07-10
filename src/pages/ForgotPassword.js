import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { BiArrowBack } from "react-icons/bi"
import { getPasswordResetToken } from '../services/operations/authAPI'
const ForgotPassword = () => {

    const {loading} = useSelector((state)=> state.auth);
    const [email, setEmail] = useState("");
    const [emailSent, setEmailSent] = useState(false)
    const dispatch = useDispatch();
    const handleOnSubmit =(e)=>{
        e.preventDefault();
        dispatch(getPasswordResetToken(email, setEmailSent))
    }
  return (
    <div className="auth-utility-page grid min-h-[calc(100vh-4.5rem)] place-items-center px-4 py-10">
      {loading ? (
        <div className="spinner"></div>
      ) : (
        <div className="w-full max-w-[500px] rounded-[28px] border border-line bg-surface p-7 shadow-card lg:p-9">
          <p className="section-kicker">Account recovery</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight text-ink">
            {!emailSent ? "Reset your password" : "Check email"}
          </h1>
          <p className="my-4 leading-7 text-ink-soft">
            {!emailSent
              ? "Have no fear. We'll email you instructions to reset your password. If you dont have access to your email we can try account recovery"
              : `We have sent the reset email to ${email}`}
          </p>
          <form onSubmit={handleOnSubmit}>
            {!emailSent && (
              <label className="w-full">
                <p className="mb-2 text-sm font-semibold text-ink">
                  Email Address <sup className="text-pink-200">*</sup>
                </p>
                <input
                  required
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  style={{
                    boxShadow: "inset 0px -1px 0px rgba(255, 255, 255, 0.18)",
                  }}
                  className="form-style"
                />
              </label>
            )}
            <button
              type="submit"
              className="btn-primary mt-6 w-full"
            >
              {!emailSent ? "Sumbit" : "Resend Email"}
            </button>
          </form>
          <div className="mt-6 flex items-center justify-between">
            <Link to="/login">
              <p className="flex items-center gap-x-2 font-semibold text-ink-soft hover:text-brand-600">
                <BiArrowBack /> Back To Login
              </p>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export default ForgotPassword
