import { useSelector } from "react-redux"
import { Outlet, useLocation } from "react-router-dom"
import Sidebar from "../components/core/Dashboard/Sidebar"
import "../components/core/Dashboard/Studio.css"

export default function Dashboard() {
  const { loading: authLoading } = useSelector(state => state.auth)
  const { loading: profileLoading } = useSelector(state => state.profile)
  const { pathname } = useLocation()
  const courseShelf = /\/(enrolled-courses|cart)\/?$/i.test(pathname)

  if (profileLoading || authLoading) {
    return <p role="status" className="lh-desk-loading">Opening your workspace…</p>
  }

  return (
    <div className="lh-dashboard">
      <Sidebar />
      <div className={courseShelf ? "lh-course-shelf" : "lh-desk"}>
        <Outlet />
      </div>
    </div>
  )
}
