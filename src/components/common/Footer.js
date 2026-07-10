import React from "react";
import { Link } from "react-router-dom";
import { FaGithub, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";

const navColumns = [
  {
    title: "Explore",
    links: [
      { label: "Home", path: "/" },
      { label: "About", path: "/about" },
      { label: "Catalog", path: "/catalog/web-development" },
      { label: "Contact", path: "/contact" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Login", path: "/login" },
      { label: "Sign up", path: "/signup" },
      { label: "Dashboard", path: "/dashboard/my-profile" },
    ],
  },
];

const socialLinks = [
  { label: "GitHub", href: "https://github.com/IG-ABHINAV/LearnHive", icon: FaGithub },
  { label: "LinkedIn", href: "https://www.linkedin.com", icon: FaLinkedinIn },
  { label: "X", href: "https://x.com", icon: FaXTwitter },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#07121c]">
      <div className="mx-auto flex w-11/12 max-w-maxContent flex-col gap-10 py-16">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div className="space-y-5 rounded-[30px] border border-white/10 bg-[#102030] p-8 shadow-[0_24px_60px_rgba(0,0,0,0.25)]">
            <Link to="/" className="flex items-center gap-2.5" aria-label="LearnHive home">
              <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-white font-display text-xl font-bold text-[#07121c]">L</span>
              <span className="font-display text-2xl font-bold tracking-tight text-white">Learn<span className="text-[#ffb347]">Hive</span></span>
            </Link>
            <p className="max-w-md text-sm leading-7 text-richblack-100">
              LearnHive is built for learners who want structure, feedback, and
              momentum without the noise of generic course marketplaces.
            </p>
            <div className="flex items-center gap-3">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/5 text-richblack-25 transition-all duration-200 hover:border-[#79c7ff] hover:text-white"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {navColumns.map((column) => (
            <div
              key={column.title}
              className="rounded-[30px] border border-white/10 bg-[#0d1a26] p-8"
            >
              <h2 className="text-lg font-semibold text-white">{column.title}</h2>
              <div className="mt-5 flex flex-col gap-3">
                {column.links.map((link) => (
                  <Link
                    key={link.label}
                    to={link.path}
                    className="text-sm text-richblack-100 transition-all duration-200 hover:text-[#79c7ff]"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-richblack-200 md:flex-row md:items-center md:justify-between">
          <p>LearnHive © {currentYear}. Crafted for focused, cohort-style learning.</p>
          <div className="flex flex-wrap gap-4">
            <Link to="/about" className="transition-all duration-200 hover:text-[#ffb347]">
              Privacy
            </Link>
            <Link to="/contact" className="transition-all duration-200 hover:text-[#ffb347]">
              Support
            </Link>
            <Link to="/signup" className="transition-all duration-200 hover:text-[#ffb347]">
              Get started
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
