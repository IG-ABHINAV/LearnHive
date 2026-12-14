import {
  Component, lazy, Suspense, useCallback, useEffect, useLayoutEffect,
  useMemo, useRef, useState, useSyncExternalStore,
} from "react";
import { FiArrowLeft, FiArrowRight, FiMenu, FiSearch, FiShoppingBag, FiUser, FiX } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../services/operations/sessionActions";
import { ACCOUNT_TYPE } from "../utils/constants";
import HiveFallback from "./HiveFallback";
import {
  afterFirstPaint, capGraphics, initialGraphics, lowerGraphics,
  readGraphicsPreference, rememberGraphicsPreference,
} from "./graphicsPolicy.mjs";
import "./hive-shell.css";

const HiveScene = lazy(() => import("./HiveScene"));
const Explore = lazy(() => import("./Explore"));
const roomTitles = {
  home: "LearnHive", catalog: "Courses", course: "Course details", learning: "My Learning",
  lesson: "Classroom", teach: "Teaching studio", account: "Account", cart: "Cart", info: "Information",
};

function roomFor(pathname, search) {
  const [section, name] = pathname.toLowerCase().split("/").filter(Boolean);
  if (!section) return "home";
  if (section === "catalog" || (section === "courses" && !name)) return "catalog";
  if (section === "courses") return "course";
  if (section === "view-course") return "lesson";
  if (section === "dashboard") {
    if (name === "enrolled-courses") return "learning";
    if (name === "cart") return "cart";
    if (["instructor", "add-course", "my-courses", "edit-course"].includes(name)) return "teach";
    return "account";
  }
  if (section === "signup" && new URLSearchParams(search).get("role") === "instructor") return "teach";
  if (["login", "signup", "forgot-password", "verify-email", "update-password"].includes(section)) return "account";
  return "info";
}

// Doors, carved signs and the keyboard directory all resolve identically.
// These are navigation choices, not substitutes for the app's route guards.
function useDirections() {
  const signedIn = useSelector(state => state.auth.token !== null);
  const role = useSelector(state => state.profile.user?.accountType);
  return useMemo(() => {
    const student = signedIn && role === ACCOUNT_TYPE.STUDENT;
    const instructor = signedIn && role === ACCOUNT_TYPE.INSTRUCTOR;
    const account = { to: signedIn ? "/dashboard/my-profile" : "/login" };
    const catalog = { to: "/catalog" };
    const learning = !signedIn
      ? { to: "/login", state: { from: "/dashboard/enrolled-courses" } }
      : student ? { to: "/dashboard/enrolled-courses" }
      : instructor ? { to: "/dashboard/my-courses" } : account;
    const teach = !signedIn ? { to: "/signup?role=instructor" }
      : instructor ? { to: "/dashboard/instructor" }
      : { to: "/contact?topic=teaching", title: "Ask about teaching at LearnHive" };
    return {
      student, signedIn, instructor,
      links: {
        home: { to: "/" }, account, catalog, learning, teach,
        lesson: signedIn ? learning : catalog,
        course: catalog,
        cart: student ? { to: "/dashboard/cart" } : account,
        info: { to: "/about" },
        next: signedIn ? learning : { to: "/signup" },
      },
    };
  }, [role, signedIn]);
}

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeToMotion(notify) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}
const prefersReducedMotion = () => window.matchMedia(motionQuery).matches;

// Preserve navigation if WebGL is unavailable, a chunk fails to load, or
// a particular room throws while rendering a legacy form.
class Boundary extends Component {
  state = { failed: false, reset: this.props.reset };

  static getDerivedStateFromProps({ reset }, state) {
    return reset === state.reset ? null : { reset, failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure?.();
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const coarseQuery = "(pointer: coarse)";
const reducedDataQuery = "(prefers-reduced-data: reduce)";

function graphicsHint() {
  const { deviceMemory, hardwareConcurrency, connection } = window.navigator;
  return initialGraphics({
    memory: deviceMemory,
    cores: hardwareConcurrency,
    coarse: window.matchMedia(coarseQuery).matches,
    saveData: connection?.saveData || window.matchMedia(reducedDataQuery).matches,
    effectiveType: connection?.effectiveType,
  });
}

function watchGraphicsHint(notify) {
  const data = window.matchMedia(reducedDataQuery);
  const connection = window.navigator.connection;
  connection?.addEventListener?.("change", notify);
  data.addEventListener("change", notify);
  return () => {
    connection?.removeEventListener?.("change", notify);
    data.removeEventListener("change", notify);
  };
}

function readPreference() {
  try {
    return readGraphicsPreference(window.localStorage);
  } catch {
    return "auto";
  }
}

function World({ room, reducedMotion, links, preference }) {
  const navigate = useNavigate();
  const hint = useSyncExternalStore(watchGraphicsHint, graphicsHint, () => "lite");
  const [ceiling, setCeiling] = useState("high");
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [fadedIn, setFadedIn] = useState(false);
  const target = preference === "lite" ? "lite" : capGraphics(hint, ceiling);
  const enabled = target !== "lite";
  const renderer = !enabled ? "fallback" : ready && started ? "ready" : "loading";

  useEffect(() => {
    if (!enabled) {
      setStarted(false);
      setReady(false);
      setFadedIn(false);
      return;
    }
    return afterFirstPaint(() => setStarted(true));
  }, [enabled]);

  useEffect(() => {
    if (renderer !== "ready") return;
    // Retain a full room behind the canvas until its first crossfade.
    const id = setTimeout(() => setFadedIn(true), reducedMotion ? 0 : 280);
    return () => clearTimeout(id);
  }, [renderer, reducedMotion]);

  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setCeiling("lite"), []);
  const onPressure = useCallback(() => {
    setCeiling(limit => capGraphics(limit, lowerGraphics(target)));
  }, [target]);

  const enter = useRef(null);
  useLayoutEffect(() => {
    enter.current = key => {
      const destination = links[key];
      if (destination?.to) navigate(destination.to, { state: destination.state });
    };
  }, [links, navigate]);
  const onEnter = useCallback(key => enter.current?.(key), []);

  return (
    <div className="hive-world" aria-hidden="true" data-renderer={renderer} data-quality={target}>
      {(!fadedIn || renderer === "fallback") && (
        <HiveFallback room={room} lite={target !== "high"} reducedMotion={reducedMotion} onEnter={onEnter} />
      )}
      {enabled && started && (
        <Boundary onFailure={onError} fallback={null}>
          <Suspense fallback={null}>
            <HiveScene room={room} quality={target} reducedMotion={reducedMotion}
              onEnter={onEnter} onError={onError} onReady={onReady} onPressure={onPressure} />
          </Suspense>
        </Boundary>
      )}
    </div>
  );
}

export function HiveAtrium() {
  const { links } = useDirections();
  return (
    <>
      <h1 className="hive-wordmark">LearnHive</h1>
      <Link className="hive-explore-link" to="/explore"><span aria-hidden="true">⬡</span> Explore</Link>
      <nav className="hive-plaque-group" aria-label="Atrium">
        <Link className="hive-sign hive-sign--catalog" {...links.catalog}><span>Courses</span></Link>
        <Link className="hive-sign hive-sign--learning" {...links.learning}><span>My Learning</span></Link>
        <Link className="hive-sign hive-sign--teach" {...links.teach}><span>Teach</span></Link>
        <Link className="hive-chapter" {...links.next} aria-label="Next Chapter">
          <span>Next<br />Chapter</span> <FiArrowRight aria-hidden="true" />
        </Link>
      </nav>
    </>
  );
}

function Directory({ home, directions, still, systemMotion, toggleStill, graphics, setGraphics }) {
  const { signedIn, student, instructor, links } = directions;
  const total = useSelector(state => state.cart.totalItems);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { key } = useLocation();
  const dialog = useRef(null);
  const close = () => dialog.current?.close();

  useEffect(() => {
    if (dialog.current?.open) dialog.current.close();
  }, [key]);

  function focusCurrentSearch(event) {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const input = document.querySelector("#hive-content .hive-catalog input[type=search]");
    if (!input) return;
    // Re-select the existing query rather than resetting the catalog filters.
    event.preventDefault();
    input.focus();
    input.select();
  }

  return (
    <>
      {!home && (
        <Link className="hive-return" to="/" aria-label="Return to the LearnHive atrium">
          <FiArrowLeft aria-hidden="true" /> LearnHive
        </Link>
      )}
      <nav className="hive-keys" aria-label="Quick links">
        <Link className="hive-key" to="/catalog?focus=search" aria-label="Search courses" title="Search courses"
          onClick={focusCurrentSearch}>
          <FiSearch aria-hidden="true" />
        </Link>
        {student && (
          <Link className="hive-key" {...links.cart} aria-label={`Cart, ${total} items`} title="Cart">
            <FiShoppingBag aria-hidden="true" />
            {total > 0 && <strong>{total}</strong>}
          </Link>
        )}
        <Link className="hive-key hive-account" {...links.account}
          aria-label={signedIn ? "My profile" : "Log in"} title={signedIn ? "My profile" : "Log in"}>
          <FiUser aria-hidden="true" /><span>{signedIn ? "Profile" : "Log in"}</span>
        </Link>
        <button className="hive-key" type="button" aria-label="Open menu" title="Open menu"
          aria-haspopup="dialog" aria-controls="hive-directory" onClick={() => dialog.current?.showModal()}>
          <FiMenu aria-hidden="true" />
        </button>
      </nav>
      <dialog id="hive-directory" className="hive-directory" ref={dialog}
        aria-labelledby="hive-directory-heading" onClick={event => {
          if (event.currentTarget === event.target) close();
        }}>
        <div>
          <div className="hive-directory-head">
            <h2 id="hive-directory-heading">Directory</h2>
            <button type="button" onClick={close} aria-label="Close menu"><FiX aria-hidden="true" /></button>
          </div>
          <nav aria-label="All rooms" onClick={event => { if (event.target.closest("a")) close(); }}>
            <Link {...links.home}>Atrium</Link>
            <Link {...links.catalog}>Courses</Link>
            <Link {...links.learning}>{instructor ? "My courses" : "My Learning"}</Link>
            <Link {...links.teach}>{instructor ? "Instructor dashboard" : "Teach"}</Link>
            {student && <Link {...links.cart}>Cart ({total})</Link>}
            {instructor && <Link to="/dashboard/add-course">Add course</Link>}
            <Link {...links.account}>{signedIn ? "My profile" : "Log in"}</Link>
            {signedIn ? <Link to="/dashboard/settings">Settings</Link> : <Link to="/signup">Sign up</Link>}
            <Link {...links.info}>About us</Link>
            <Link to="/contact">Contact us</Link>
            {signedIn && (
              <button type="button" onClick={() => {
                close();
                dispatch(logout(navigate));
              }}>Log out</button>
            )}
          </nav>
          <label className="hive-motion">
            <input type="checkbox" checked={still || systemMotion} disabled={systemMotion} onChange={toggleStill} />
            {systemMotion ? "Reduced motion (device setting)" : "Reduce camera motion"}
          </label>
          <label className="hive-graphics">
            <span>Graphics</span>
            <select value={graphics} onChange={event => setGraphics(event.target.value)}>
              <option value="auto">Auto</option>
              <option value="lite">Lightweight</option>
            </select>
          </label>
        </div>
      </dialog>
    </>
  );
}

export default function HiveShell({ children }) {
  const location = useLocation();
  if (/^\/explore\/?$/i.test(location.pathname)) return <Suspense fallback={<main className="explore-loading" role="status">Opening Explore…</main>}><Explore /></Suspense>;
  return <StoryShell>{children}</StoryShell>;
}

function StoryShell({ children }) {
  const { pathname, search, hash } = useLocation();
  const room = roomFor(pathname, search);
  const home = room === "home";
  const directions = useDirections();
  const systemMotion = useSyncExternalStore(subscribeToMotion, prefersReducedMotion, () => true);
  const [still, setStill] = useState(false);
  const [graphics, setGraphics] = useState(readPreference);
  const reducedMotion = still || systemMotion;
  const changeGraphics = value => {
    setGraphics(value === "lite" ? "lite" : "auto");
    try { rememberGraphicsPreference(window.localStorage, value); } catch { /* Storage is optional. */ }
  };
  const panel = useRef(null);
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    document.title = home ? "LearnHive" : `${roomTitles[room]} · LearnHive`;
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (hash) return;
    panel.current.scrollTop = 0;
    panel.current.focus({ preventScroll: true });
  }, [room, home, pathname, hash]);

  return (
    <div className="hive-shell" data-room={room} data-still={reducedMotion}>
      <a href="#hive-content" className="hive-skip">Skip to content</a>
      <World room={room} reducedMotion={reducedMotion} links={directions.links} preference={graphics} />
      <Directory home={home} directions={directions} still={still} systemMotion={systemMotion}
        toggleStill={() => setStill(value => !value)} graphics={graphics} setGraphics={changeGraphics} />
      <main className="hive-workspace" id="hive-content" tabIndex={-1} ref={panel}
        aria-label={roomTitles[room]}>
        <Boundary reset={pathname} fallback={
          <div className="hive-unavailable" role="alert">
            <h1>This room couldn’t open.</h1>
            <Link to="/">Return to the atrium</Link>
          </div>
        }>
          {children}
        </Boundary>
      </main>
    </div>
  );
}
