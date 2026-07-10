import React from 'react'
import * as Icons from "react-icons/vsc"
import { useDispatch } from "react-redux"
import { NavLink, matchPath, useLocation } from "react-router-dom"

import { resetCourseState } from "../../../slices/courseSlice"

const SidebarLink = ({link, iconName}) => {
    const Icon = Icons[iconName];
    const location = useLocation();
    const dispatch = useDispatch();

    const matchRoute = (route) => {
        return matchPath({ path: route }, location.pathname)
      }
  return (
    <NavLink
    to={link.path}
    // TODO: Reason behind this
    onClick={() => dispatch(resetCourseState())} 
    className={`relative mx-3 rounded-xl px-5 py-3 text-sm font-semibold ${
      matchRoute(link.path)
        ? "bg-brand-50 text-brand-700"
        : "text-ink-soft hover:bg-surface-warm hover:text-ink"
    } transition-all duration-200`}
  > 
    {/* Yellow bar */}
    <span
      className={`absolute left-0 top-2 h-[calc(100%-1rem)] w-1 rounded-full bg-brand-500 ${
        matchRoute(link.path) ? "opacity-100" : "opacity-0"
      }`}
    ></span>
    <div className="flex items-center gap-x-2">
      {/* Icon Goes Here */}
      <Icon className="text-lg" />
      <span>{link.name}</span>
    </div>
  </NavLink>
  )
}

export default SidebarLink
