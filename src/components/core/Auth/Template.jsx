import { Link } from "react-router-dom"
import AccountFrame from "./AccountFrame"
import LoginForm from "./LoginForm"
import SignupForm from "./SignupForm"

export default function Template({ title, formType }) {
  const signup = formType === "signup"
  return (
    <AccountFrame title={title} symbol={signup ? "user" : "key"}>
      {signup ? <SignupForm /> : <LoginForm />}
      <div className="lh-account-footer">
        {signup ? <>Already have an account? <Link to="/login">Sign in</Link></>
          : <>New to LearnHive? <Link to="/signup">Create an account</Link></>}
      </div>
    </AccountFrame>
  )
}
