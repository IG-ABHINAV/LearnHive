import React, { useEffect, useState } from "react";
import logo from "../../assets/Logo/Logo-Full-Light.png";
import { Link, matchPath, useLocation } from "react-router-dom";
import { NavbarLinks } from "../../data/navbar-links";
import { useSelector } from "react-redux";
import { AiOutlineShoppingCart } from "react-icons/ai";
import ProfileDropDown from "../core/Auth/ProfileDropDown";
import { apiConnector } from "../../services/apiconnector";
import { categories } from "../../services/apis";
import { IoIosArrowDown } from "react-icons/io";
import { HiMiniBars3BottomRight, HiMiniXMark } from "react-icons/hi2";
import "./loader.css";

const fallbackSubLinks = [
  { name: "Web Development" },
  { name: "Data Science" },
  { name: "DevOps" },
  { name: "UI UX Design" },
];

const Navbar = () => {
  const { token } = useSelector((state) => state.auth);
  const { user } = useSelector((state) => state.profile);
  const { totalItems } = useSelector((state) => state.cart);
  const location = useLocation();

  const [subLinks, setSubLinks] = useState(fallbackSubLinks);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const fetchSublinks = async () => {
      try {
        const result = await apiConnector("GET", categories.CATEGORIES_API);

        if (result?.data?.data?.length) {
          setSubLinks(result.data.data);
        }
      } catch (error) {
        setSubLinks(fallbackSubLinks);
      }
    };

    fetchSublinks();
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const matchRoute = (route) => {
    return matchPath({ path: route }, location.pathname);
  };

  const catalogIsActive = location.pathname.includes("/catalog");

  return (
    <header className="sticky top-0 z-[100] border-b border-white/10 bg-richblack-900/80 backdrop-blur-xl">
      <div className="mx-auto w-11/12 max-w-maxContent py-4">
        <div className="rounded-[28px] border border-white/10 bg-[#0f1d2c]/90 px-4 py-3 shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="shrink-0">
              <img src={logo} width={150} height={40} loading="lazy" alt="LearnHive" />
            </Link>

            <nav className="hidden items-center gap-2 lg:flex">
              {NavbarLinks.map((link, index) => (
                <div key={index} className="relative group">
                  {link.title === "Catalog" ? (
                    <>
                      <button
                        type="button"
                        className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                          catalogIsActive
                            ? "bg-[#ffb347] text-richblack-900"
                            : "text-richblack-25 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <span>{link.title}</span>
                        <IoIosArrowDown className="text-base" />
                      </button>

                      <div className="invisible absolute left-1/2 top-full z-50 mt-3 w-[320px] -translate-x-1/2 rounded-[24px] border border-white/10 bg-[#132335] p-3 opacity-0 shadow-[0_24px_60px_rgba(0,0,0,0.35)] transition-all duration-200 group-hover:visible group-hover:opacity-100">
                        <p className="px-3 pb-3 text-xs uppercase tracking-[0.2em] text-[#79c7ff]">
                          Browse Tracks
                        </p>
                        <div className="grid gap-2">
                          {subLinks.length ? (
                            subLinks.map((subLink, subIndex) => (
                              <Link
                                className="rounded-2xl border border-transparent px-3 py-3 text-sm text-richblack-25 transition-all duration-200 hover:border-white/10 hover:bg-white/5 hover:text-white"
                                to={`catalog/${encodeURIComponent(subLink.name)}`}
                                key={subIndex}
                              >
                                {subLink.name}
                              </Link>
                            ))
                          ) : (
                            <span className="loader mx-auto my-4"></span>
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <Link
                      to={link?.path}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                        matchRoute(link?.path)
                          ? "bg-[#ffb347] text-richblack-900"
                          : "text-richblack-25 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      {link.title}
                    </Link>
                  )}
                </div>
              ))}
            </nav>

            <div className="hidden items-center gap-3 lg:flex">
              {user && user?.accountType !== "Instructor" && (
                <Link
                  to="/dashboard/cart"
                  className="relative rounded-full border border-white/10 bg-white/5 p-3 text-richblack-25 transition-all duration-200 hover:border-[#79c7ff] hover:text-white"
                >
                  <AiOutlineShoppingCart className="text-xl" />
                  {totalItems > 0 && (
                    <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-[#ff7a59] text-[10px] font-bold text-white">
                      {totalItems}
                    </span>
                  )}
                </Link>
              )}

              {token === null && (
                <>
                  <Link
                    to="/login"
                    className="rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-richblack-25 transition-all duration-200 hover:border-[#79c7ff] hover:text-white"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    className="rounded-full bg-[#ffb347] px-5 py-2 text-sm font-semibold text-richblack-900 shadow-[6px_6px_0px_0px_rgba(255,122,89,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:-translate-x-0.5 hover:shadow-[8px_8px_0px_0px_rgba(255,122,89,0.7)]"
                  >
                    Start free
                  </Link>
                </>
              )}

              {token !== null && <ProfileDropDown />}
            </div>

            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/5 text-richblack-25 transition-all duration-200 hover:text-white lg:hidden"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                <HiMiniXMark className="text-2xl" />
              ) : (
                <HiMiniBars3BottomRight className="text-2xl" />
              )}
            </button>
          </div>

          {isMenuOpen && (
            <div className="mt-4 space-y-4 rounded-[24px] border border-white/10 bg-[#132335] p-4 lg:hidden">
              <div className="grid gap-2">
                {NavbarLinks.map((link, index) =>
                  link.title === "Catalog" ? (
                    <div key={index} className="rounded-[22px] border border-white/10 bg-white/5 p-3">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-sm font-semibold text-white">{link.title}</p>
                        <IoIosArrowDown className="text-richblack-25" />
                      </div>
                      <div className="grid gap-2">
                        {subLinks.map((subLink, subIndex) => (
                          <Link
                            key={subIndex}
                            to={`catalog/${encodeURIComponent(subLink.name)}`}
                            className="rounded-2xl border border-transparent px-3 py-2 text-sm text-richblack-25 transition-all duration-200 hover:border-white/10 hover:bg-white/5 hover:text-white"
                          >
                            {subLink.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <Link
                      key={index}
                      to={link?.path}
                      className={`rounded-[22px] px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                        matchRoute(link?.path)
                          ? "bg-[#ffb347] text-richblack-900"
                          : "border border-white/10 bg-white/5 text-richblack-25"
                      }`}
                    >
                      {link.title}
                    </Link>
                  )
                )}
              </div>

              <div className="flex flex-col gap-3 border-t border-white/10 pt-4">
                {user && user?.accountType !== "Instructor" && (
                  <Link
                    to="/dashboard/cart"
                    className="flex items-center justify-between rounded-[22px] border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-richblack-25"
                  >
                    <span>Cart</span>
                    <span className="rounded-full bg-[#ff7a59] px-2 py-1 text-xs text-white">
                      {totalItems}
                    </span>
                  </Link>
                )}

                {token === null ? (
                  <>
                    <Link
                      to="/login"
                      className="rounded-[22px] border border-white/10 px-4 py-3 text-center text-sm font-semibold text-richblack-25"
                    >
                      Log in
                    </Link>
                    <Link
                      to="/signup"
                      className="rounded-[22px] bg-[#ffb347] px-4 py-3 text-center text-sm font-semibold text-richblack-900"
                    >
                      Start free
                    </Link>
                  </>
                ) : (
                  <Link
                    to="/dashboard/my-profile"
                    className="rounded-[22px] bg-[#ffb347] px-4 py-3 text-center text-sm font-semibold text-richblack-900"
                  >
                    Open dashboard
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
