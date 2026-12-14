import { lazy, Suspense } from "react";
import { useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import OpenRoute from "./components/core/Auth/OpenRoute";
import PrivateRoute from "./components/core/Auth/PrivateRoute";
import { ACCOUNT_TYPE } from "./utils/constants";
import "./App.css";
import HiveShell, { HiveAtrium } from "./hive/HiveShell";

const CatalogHub = lazy(() => import("./hive/HiveCatalogHub"));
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

function RoleGuard({ allow, children }) {
  const role = useSelector(state => state.profile.user?.accountType);
  return role === allow ? children : <Navigate replace to="/dashboard/my-profile" />;
}

export default function App() {

  // Only the contents of a room suspend. The building, its camera and its
  // accessible signs are never remounted by a navigation or a slow API.
  return (
    <HiveShell>
      <Suspense fallback={<p className="hive-loading" role="status">Opening the room…</p>}>
        <Routes>
          <Route path="/" element={<HiveAtrium />} />
          <Route path="catalog" element={<CatalogHub />} />
          <Route path="catalog/:catalogName" element={<Catalog />} />
          <Route path="courses" element={<Navigate to="/catalog" replace />} />
          <Route path="courses/:courseId" element={<CourseDetails />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<ContactPage />} />

          <Route path="forgot-password" element={<OpenRoute><ForgotPassword /></OpenRoute>} />
          <Route path="signup" element={<OpenRoute><Signup /></OpenRoute>} />
          <Route path="login" element={<OpenRoute><Login /></OpenRoute>} />
          <Route path="verify-email" element={<OpenRoute><VerifyEmail /></OpenRoute>} />
          <Route path="update-password/:id" element={<OpenRoute><UpdatePassword /></OpenRoute>} />

          <Route element={<PrivateRoute><Dashboard /></PrivateRoute>}>
            <Route path="dashboard" element={<Navigate replace to="/dashboard/my-profile" />} />
            <Route path="dashboard/my-profile" element={<MyProfile />} />
            <Route path="dashboard/Settings" element={<Settings />} />
          </Route>
          <Route element={
            <PrivateRoute>
              <RoleGuard allow={ACCOUNT_TYPE.STUDENT}><Dashboard /></RoleGuard>
            </PrivateRoute>
          }>
            <Route path="dashboard/cart" element={<Cart />} />
            <Route path="dashboard/enrolled-courses" element={<EnrolledCourses />} />
          </Route>
          <Route element={
            <PrivateRoute>
              <RoleGuard allow={ACCOUNT_TYPE.INSTRUCTOR}><Dashboard /></RoleGuard>
            </PrivateRoute>
          }>
            <Route path="dashboard/instructor" element={<Instructor />} />
            <Route path="dashboard/add-course" element={<AddCourse />} />
            <Route path="dashboard/my-courses" element={<MyCourses />} />
            <Route path="dashboard/edit-course/:courseId" element={<EditCourse />} />
          </Route>
          <Route element={
            <PrivateRoute>
              <RoleGuard allow={ACCOUNT_TYPE.STUDENT}><ViewCourse /></RoleGuard>
            </PrivateRoute>
          }>
            <Route
              path="view-course/:courseId/section/:sectionId/sub-section/:subSectionId"
              element={<VideoDetails />}
            />
          </Route>
          <Route path="*" element={<Error />} />
        </Routes>
      </Suspense>
    </HiveShell>
  );
}
