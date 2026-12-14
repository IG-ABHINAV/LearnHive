import { VscAccount, VscAdd, VscDashboard, VscMortarBoard, VscSettingsGear, VscVm } from "react-icons/vsc"
import { FiShoppingBag } from "react-icons/fi"
import { useDispatch } from "react-redux"
import { NavLink } from "react-router-dom"
import { resetCourseState } from "../../../slices/courseSlice"

const icons = { VscAccount, VscAdd, VscDashboard, VscMortarBoard, VscSettingsGear, VscVm, VscBasket: FiShoppingBag }

export default function SidebarLink({ link, iconName }) {
  const dispatch = useDispatch()
  const Icon = icons[iconName] || VscAccount
  return (
    <NavLink to={link.path} onClick={() => dispatch(resetCourseState())}>
      <Icon aria-hidden="true" size={17} />{link.name}
    </NavLink>
  )
}
