import { useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { VscSignOut } from "react-icons/vsc"
import SidebarLink from "./SidebarLink"
import { sidebarLinks } from "../../../data/dashboard-links"
import { logout } from "../../../services/operations/authAPI"
import { resetCourseState } from "../../../slices/courseSlice"
import ActionDialog from "./ActionDialog"

export default function Sidebar() {
  const { user } = useSelector(state => state.profile)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [confirm, setConfirm] = useState(false)
  // The student route tree exposes a cart, not a purchase-history page.
  const links = sidebarLinks.filter(link => !link.type || link.type === user?.accountType)
    .map(link => link.path === "/dashboard/purchase-history"
      ? { ...link, path: "/dashboard/cart", name: "Cart", icon: "VscBasket" }
      : link)
  links.push({ path: "/dashboard/settings", name: "Settings", icon: "VscSettingsGear" })
  const active = pathname.toLowerCase().replace(/\/$/, "").replace(/\/edit-course\/.+$/, "/my-courses")
  return (
    <>
      <nav className="lh-studio-nav" aria-label="Your workspace">
        <div className="lh-studio-links">
          {links.map(link => <SidebarLink key={link.path} link={link} iconName={link.icon} />)}
        </div>
        <select aria-label="Choose workspace" value={active} onChange={event => {
          dispatch(resetCourseState())
          navigate(event.target.value)
        }}>
          {links.map(link => <option key={link.path} value={link.path}>{link.name}</option>)}
        </select>
        <button className="lh-logout" onClick={() => setConfirm(true)} aria-label="Sign out" title="Sign out">
          <VscSignOut size={21} aria-hidden="true" />
        </button>
      </nav>
      {confirm && <ActionDialog modalData={{
        text1: "Sign out of LearnHive?",
        text2: "You’ll need to sign in again to reopen this workspace.",
        btn1Text: "Sign out",
        btn2Text: "Cancel",
        btn1Handler: () => dispatch(logout(navigate)),
        btn2Handler: () => setConfirm(false),
      }} />}
    </>
  )
}
