import { FcGoogle } from "react-icons/fc"
import { useSelector } from "react-redux"

import frameImg from "../../../assets/Images/frame.png"
import LoginForm from "./LoginForm"
import SignupForm from "./SignupForm"

function Template({ title, description1, description2, image, formType }) {
  const { loading } = useSelector((state) => state.auth)

  return (
    <main className="relative grid min-h-[calc(100vh-4.5rem)] place-items-center overflow-hidden px-0 py-8">
      {loading ? (
        <div className="spinner"></div>
      ) : (
        <div className="mx-auto grid w-11/12 max-w-maxContent items-center gap-8 py-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="order-2 rounded-[32px] border border-line bg-surface p-6 shadow-card sm:p-9 lg:order-1">
            <p className="section-kicker">Your learning space</p>
            <h1 className="mt-4 text-3xl font-semibold leading-tight text-ink sm:text-4xl">
              {title}
            </h1>
            <p className="mt-4 text-base leading-7">
              <span className="text-ink-soft">{description1}</span>{" "}
              <span className="font-display font-semibold italic text-grape-500">
                {description2}
              </span>
            </p>
            {formType === "signup" ? <SignupForm /> : <LoginForm />}
          </div>
          <div className="relative order-1 mx-auto w-full max-w-[560px] lg:order-2">
            <div className="absolute -left-6 top-10 h-28 w-28 rounded-full bg-brand-200 blur-2xl" />
            <div className="absolute -bottom-4 right-6 h-32 w-32 rounded-full bg-grape-200 blur-2xl" />
            <img
              src={frameImg}
              alt="Pattern"
              width={558}
              height={504}
              loading="lazy"
            />
            <img
              src={image}
              alt="Students"
              width={558}
              height={504}
              loading="lazy"
              className="absolute -top-3 right-3 z-10 rounded-[28px] shadow-lift"
            />
          </div>
        </div>
      )}
    </main>
  )
}

export default Template
