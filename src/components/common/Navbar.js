import React, { useEffect, useState } from "react";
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
import { demoTracks } from "../../data/demo-tracks";

const fallbackSubLinks = demoTracks;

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
    <header className="sticky top-0 z-[100] border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto w-11/12 max-w-maxContent py-4">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="LearnHive home">
            <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-ink font-display text-xl font-bold text-white shadow-card">L</span>
            <span className="font-display text-2xl font-bold tracking-tight text-ink">Learn<span className="text-brand-500">Hive</span></span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NavbarLinks.map((link, index) => (
              <div key={index} className="relative group">
                {link.title === "Catalog" ? (
                  <>
                    <button
                      type="button"
                      className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                        catalogIsActive
                          ? "bg-brand-50 text-brand-700"
                          : "text-ink-soft hover:bg-surface hover:text-ink"
                      }`}
                    >
                      <span>{link.title}</span>
                      <IoIosArrowDown className="text-base" />
                    </button>

                    <div className="invisible absolute left-1/2 top-full z-50 mt-3 w-[420px] -translate-x-1/2 rounded-3xl border border-line bg-surface p-3 opacity-0 shadow-lift transition-all duration-200 group-hover:visible group-hover:opacity-100">
                      <p className="px-3 pb-3 text-xs uppercase tracking-[0.2em] text-grape-500">
                        Browse Tracks
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {subLinks.length ? (
                          subLinks.map((subLink, subIndex) => (
                            <Link
                              className="rounded-2xl px-3 py-3 text-sm font-medium text-ink-soft transition-all duration-200 hover:bg-brand-50 hover:text-brand-700"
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
                        ? "bg-brand-50 text-brand-700"
                        : "text-ink-soft hover:bg-surface hover:text-ink"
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
                className="relative rounded-full border border-line bg-surface p-3 text-ink-soft transition-all duration-200 hover:border-brand-200 hover:text-brand-600"
              >
                <AiOutlineShoppingCart className="text-xl" />
                {totalItems > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-brand-500 text-[10px] font-bold text-white">
                    {totalItems}
                  </span>
                )}
              </Link>
            )}

            {token === null && (
              <>
                <Link
                  to="/login"
                  className="rounded-full px-4 py-2 text-sm font-semibold text-ink-soft transition-all duration-200 hover:text-ink"
                >
                  Log in
                </Link>
                <Link to="/signup" className="btn-primary">
                  Start free
                </Link>
              </>
            )}

            {token !== null && <ProfileDropDown />}
          </div>

          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-ink-soft transition-all duration-200 hover:text-ink lg:hidden"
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
          <div className="mt-4 space-y-4 rounded-3xl border border-line bg-surface p-4 lg:hidden">
            <div className="grid gap-2">
              {NavbarLinks.map((link, index) =>
                link.title === "Catalog" ? (
                  <div key={index} className="rounded-3xl border border-line bg-surface-warm p-3">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-sm font-semibold text-ink">{link.title}</p>
                      <IoIosArrowDown className="text-ink-soft" />
                    </div>
                    <div className="grid gap-2">
                      {subLinks.map((subLink, subIndex) => (
                        <Link
                          key={subIndex}
                          to={`catalog/${encodeURIComponent(subLink.name)}`}
                          className="rounded-2xl px-3 py-2 text-sm text-ink-soft transition-all duration-200 hover:bg-surface hover:text-ink"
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
                    className={`rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                      matchRoute(link?.path)
                        ? "bg-brand-50 text-brand-700"
                        : "border border-line bg-surface text-ink-soft"
                    }`}
                  >
                    {link.title}
                  </Link>
                )
              )}
            </div>

            <div className="flex flex-col gap-3 border-t border-line pt-4">
              {user && user?.accountType !== "Instructor" && (
                <Link
                  to="/dashboard/cart"
                  className="flex items-center justify-between rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink-soft"
                >
                  <span>Cart</span>
                  <span className="rounded-full bg-brand-500 px-2 py-1 text-xs text-white">
                    {totalItems}
                  </span>
                </Link>
              )}

              {token === null ? (
                <>
                  <Link
                    to="/login"
                    className="rounded-2xl border border-line bg-surface px-4 py-3 text-center text-sm font-semibold text-ink-soft"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    className="btn-primary w-full"
                  >
                    Start free
                  </Link>
                </>
              ) : (
                <Link
                  to="/dashboard/my-profile"
                  className="btn-primary w-full"
                >
                  Open dashboard
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
