import { cacheProfile } from "../userSession"
import {toast} from "react-hot-toast"
import { setLoading, setToken } from "../../slices/authSlice"
import {setUser}  from "../../slices/profileSlice"
import { apiConnector } from "../apiconnector"
import { endpoints } from "../apis"

const {
  SENDOTP_API,
  SIGNUP_API,
  LOGIN_API,
  RESETPASSTOKEN_API,
  RESETPASSWORD_API,
} = endpoints

// Functions to make async backend calls with data from UI or store and then to update UI or control the navigation after receiving response.
export function sendOtp(email, navigate){
  return async (dispatch) => {
     const toastId = toast.loading("Loading...")
     dispatch(setLoading(true));

     try {
      const response = await apiConnector("POST", SENDOTP_API, {
        email,
        checkUserPresent: true,
      })

      if(!response.data.success){
        throw new Error(response.data.message)
      }

      toast.success("OTP Sent Successfully")
      navigate("/verify-email")
     } catch (error) {
      toast.error("Could Not Send OTP")
     }
     dispatch(setLoading(false));
     toast.dismiss(toastId);
  }
}

export function signUp(
  accountType,
  firstName,
  lastName,
  email,
  password,
  confirmPassword,
  otp,
  navigate
){
  return async (dispatch) => {
     const toastId = toast.loading("Loading...")
     dispatch(setLoading(true));

     try {
      const response = await apiConnector("POST", SIGNUP_API, {
        accountType,
        firstName,
        lastName,
        email,
        password,
        confirmPassword,
        otp
      })

      if(!response.data.success){
        throw new Error(response.data.message)
      }

      toast.success("Signup successful")
      navigate("/login")
     } catch (error) {
      toast.error("Could Not Sign up user")
     }
     dispatch(setLoading(false));
     toast.dismiss(toastId);
  }
}

export function login(email, password, navigate){
  return async (dispatch) => {
     const toastId = toast.loading("Loading...")
     dispatch(setLoading(true));

     try {
      const response = await apiConnector("POST", LOGIN_API, {
        email,
        password,
      })

      if(!response.data.success){
        throw new Error(response.data.message)
      }

      const { token, existingUser } = response.data
      if (!token || !existingUser?._id) throw new Error("Incomplete login response")
      const user = cacheProfile(existingUser)
      localStorage.setItem("token", JSON.stringify(token))
      dispatch(setToken(token))
      dispatch(setUser(user))
      toast.success("Signed in")
      navigate("/dashboard/my-profile")
     } catch (error) {
      const status = error.response?.status
      toast.error(status === 400 || status === 401
        ? "Could not sign in. Check your email and password."
        : "Sign-in is temporarily unavailable.")
     }
     dispatch(setLoading(false));
     toast.dismiss(toastId);
  }
}

export { logout } from "./sessionActions"

export function getPasswordResetToken(email, setEmailSent){
  return async(dispatch) =>{
    const toastId = toast.loading("Loading...")
    dispatch(setLoading(true));

    try {
     const response = await apiConnector("POST", RESETPASSTOKEN_API, {email});

      if(!response.data.success){
        throw new Error(response.data.message)
      }

      toast.success("Mail Sent successful")
      setEmailSent(true);
    } catch (error) {
      toast.error("Could Not Send Mail")
    }
    dispatch(setLoading(false));
     toast.dismiss(toastId);
  }
}

export function resetPassword(password, confirmPassword, token, navigate) {
  return async(dispatch)=>{
    const toastId = toast.loading("Loading in reset password")
    dispatch(setLoading(true));

    try {
      const response = await apiConnector("POST", RESETPASSWORD_API, {password, confirmPassword, token})

      if(!response.data.success){
        throw new Error(response.data.message)
      }

      toast.success("Password reset successful")
      navigate('/login')

    } catch (error) {
      toast.error("Unable to reset password");
    }

    dispatch(setLoading(false));
    toast.dismiss(toastId);
  }
}
