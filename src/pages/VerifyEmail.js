import { useEffect, useState } from "react";
import OtpInput from "react-otp-input";
import { Link } from "react-router-dom";
import { BiArrowBack } from "react-icons/bi";
import { RxCountdownTimer } from "react-icons/rx";
import { useDispatch, useSelector } from "react-redux";
import { sendOtp, signUp } from "../services/operations/authAPI";
import { useNavigate } from "react-router-dom";

const VerifyEmail = () => {
    const [otp, setOtp] = useState('');
    const {loading, signupData} = useSelector((state)=> state.auth);
    const dispatch= useDispatch();
    const navigate = useNavigate();
    
    useEffect(() => {
      if(!signupData) navigate('/signup')
    }, [])
    
    const handleVerifyAndSignup = (e) => {
        e.preventDefault();
        const {
            accountType,
            firstName,
            lastName,
            email,
            password,
            confirmPassword,
        } = signupData
        dispatch(signUp(accountType,
            firstName,
            lastName,
            email,
            password,
            confirmPassword,
            otp, navigate))
    }

  return (
    <div className="auth-utility-page grid min-h-[calc(100vh-4.5rem)] place-items-center px-4 py-10">
      {loading ? (
        <div>
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="w-full max-w-[500px] rounded-[28px] border border-line bg-surface p-7 shadow-card lg:p-9">
          <p className="section-kicker">Secure your account</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight text-ink">
            Verify Email
          </h1>
          <p className="my-4 leading-7 text-ink-soft">
            A verification code has been sent to you. Enter the code below
          </p>
          <form onSubmit={handleVerifyAndSignup}>
            <OtpInput
              value={otp}
              onChange={setOtp}
              numInputs={6}
              renderInput={(props) => (
                <input
                  {...props}
                  placeholder="-"
                  style={{
                    boxShadow: "inset 0px -1px 0px rgba(255, 255, 255, 0.18)",
                  }}
                  className="aspect-square w-[48px] rounded-xl border border-line bg-surface-warm text-center text-lg font-semibold text-ink outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100 lg:w-[60px]"
                />
              )}
              containerStyle={{
                justifyContent: "space-between",
                gap: "0 6px",
              }}
            />
            <button
              type="submit"
              className="btn-primary mt-6 w-full"
            >
              Verify Email
            </button>
          </form>
          <div className="mt-6 flex items-center justify-between">
            <Link to="/signup">
              <p className="flex items-center gap-x-2 font-semibold text-ink-soft hover:text-brand-600">
                <BiArrowBack /> Back To Signup
              </p>
            </Link>
            <button
              className="flex items-center gap-x-2 font-semibold text-grape-500"
              onClick={() => dispatch(sendOtp(signupData.email))}
            >
              <RxCountdownTimer />
              Resend it
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default VerifyEmail
