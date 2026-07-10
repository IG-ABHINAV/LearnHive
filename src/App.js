import { Route, Routes } from "react-router-dom";
import "./App.css";
import Navbar from "./components/common/Navbar"
import OpenRoute from "./components/core/Auth/OpenRoute"
import PrivateRoute from "./components/core/Auth/PrivateRoute";
import { useSelector } from "react-redux";
import { ACCOUNT_TYPE } from "./utils/constants";
import toast from "react-hot-toast";
import picture from "./assets/Images/Photo.jpg"
import { lazy, Suspense, useEffect } from "react";

const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const UpdatePassword = lazy(() => import("./pages/UpdatePassword"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail"));
const About = lazy(() => import("./pages/About"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Catalog = lazy(() => import("./pages/Catalog"));
const CourseDetails = lazy(() => import("./pages/CourseDetails"));
const ViewCourse = lazy(() => import("./pages/ViewCourse"));
const Error = lazy(() => import("./pages/Error"));
const MyProfile = lazy(() => import("./components/core/Dashboard/MyProfile"));
const Settings = lazy(() => import("./components/core/Dashboard/Settings"));
const EnrolledCourses = lazy(() => import("./components/core/Dashboard/EnrolledCourses"));
const Cart = lazy(() => import("./components/core/Dashboard/Cart"));
const AddCourse = lazy(() => import("./components/core/Dashboard/Add Course/index"));
const MyCourses = lazy(() => import("./components/core/Dashboard/MyCourses"));
const EditCourse = lazy(() => import("./components/core/Dashboard/EditCourse"));
const VideoDetails = lazy(() => import("./components/core/ViewCourse/VideoDetails"));
const Instructor = lazy(() => import("./components/core/Dashboard/Instructor"));

function App() {
  
  const { user } = useSelector((state) => state.profile)

  useEffect(() => {
    const toastId = "demo-api-notice";
    toast.custom(
      (t) => (
        <div
          className={`${
            t.visible ? "animate-enter" : "animate-leave"
          } max-w-md rounded-[24px] border border-[#ffb347]/35 bg-[#f7f3ea] p-4 text-richblack-900 shadow-[12px_12px_0px_0px_rgba(255,122,89,0.5)]`}
        >
          <div className="flex items-start gap-3">
            <img
              className="h-11 w-11 rounded-2xl border border-richblack-900/10 object-cover"
              src={picture}
              alt="LearnHive"
            />
            <div className="space-y-1">
              <p className="font-display text-sm font-bold uppercase tracking-[0.18em] text-richblack-700">
                Demo Notice
              </p>
              <p className="text-sm leading-6 text-richblack-700">
                If the demo API is cold, data-heavy screens can take a few extra
                seconds on first load.
              </p>
            </div>
          </div>
        </div>
      ),
      {
        id: toastId,
        duration: 4000,
      }
    );

    return () => toast.dismiss(toastId);
  }, []);

  return (
    <div className="min-h-screen w-full bg-canvas text-ink flex flex-col font-inter" >
      <Navbar/>
      <Suspense
        fallback={
          <div className="grid min-h-[calc(100vh-112px)] place-items-center">
            <div className="spinner"></div>
          </div>
        }
      >
        <Routes>
              <Route path="/" element={<Home/>} />
              <Route path="catalog/:catalogName" element={<Catalog/>} />
              <Route path="courses/:courseId" element={<CourseDetails/>}/>

              <Route path="forgot-password" element={<OpenRoute><ForgotPassword/></OpenRoute>}/>
              <Route path="signup" element={
                <OpenRoute>
                  <Signup/>
                </OpenRoute>
              } />
              <Route path="login" element={
                <OpenRoute>
                  <Login/>
                </OpenRoute>
              } />
              <Route
                path="verify-email"
                element={
                  <OpenRoute>
                    <VerifyEmail />
                  </OpenRoute>
                }
              />  

              <Route
                path="update-password/:id"
                element={
                  <OpenRoute>
                    <UpdatePassword />
                  </OpenRoute>
                }
              />  

            <Route
                  path="about"
                  element={<About />}
            />  
            <Route
              path="contact"
              element={<ContactPage />}
            />  

            <Route 
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            >
              <Route path="dashboard/my-profile" element={<MyProfile />} />
              <Route path="dashboard/Settings" element={<Settings />} />
              

              {
                user?.accountType === ACCOUNT_TYPE.STUDENT && (
                  <>
                  <Route path="dashboard/cart" element={<Cart />} />
                  <Route path="dashboard/enrolled-courses" element={<EnrolledCourses />} />
                  </>
                )
              }

              {
                user?.accountType === ACCOUNT_TYPE.INSTRUCTOR && (
                  <>
                  <Route path="dashboard/instructor" element={<Instructor />} />
                  <Route path="dashboard/add-course" element={<AddCourse />} />
                  <Route path="dashboard/my-courses" element={<MyCourses />} />
                  <Route path="dashboard/edit-course/:courseId" element={<EditCourse />} />
                  </>
                )
              }

            </Route>

            <Route element={
              <PrivateRoute>
                <ViewCourse/>
              </PrivateRoute>
            }>

              {
                user?.accountType === ACCOUNT_TYPE.STUDENT && (
                  <>
                    <Route
                      path="view-course/:courseId/section/:sectionId/sub-section/:subSectionId"
                      element={<VideoDetails/>}
                    />
                  </>
                )
              }
            </Route>
            <Route path="*" element={<Error />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
