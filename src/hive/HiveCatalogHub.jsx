import { useEffect, useId, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FiArrowUpRight, FiBookOpen, FiSearch } from "react-icons/fi";
import { axiosInstance } from "../services/apiconnector";
import { courseEndpoints } from "../services/apis";
import { demoTracks } from "../data/demo-tracks";
import "./hive-catalog.css";

const initial = { status: "loading", values: [] };

function cleanName(value) {
  return typeof value === "string" ? value.trim() : "";
}

async function fetchCollection(url, signal) {
  const { data } = await axiosInstance.get(url, { signal, timeout: 16000 });
  if (data?.success !== true || !Array.isArray(data.data)) throw new Error("Invalid catalog response");
  return data.data.filter(item => item && typeof item === "object");
}

function instructorName(instructor) {
  return [cleanName(instructor?.firstName), cleanName(instructor?.lastName)].filter(Boolean).join(" ");
}
function priceLabel(value) {
  if (value == null || value === "") return "";
  const amount = Number(value);
  return !Number.isFinite(amount) || amount < 0 ? "" : amount === 0 ? "Free" :
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount);
}

export default function HiveCatalogHub() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const [attempt, setAttempt] = useState(0);
  const [categories, setCategories] = useState(initial);
  const [courses, setCourses] = useState(initial);
  const input = useRef(null);
  const id = useId();
  const focusSearch = params.get("focus") === "search";

  useEffect(() => {
    if (!focusSearch) return;
    // The rail animates the room reveal, but a direct search link should still
    // place focus in an accessible field when the browser can render the tool.
    const frame = requestAnimationFrame(() => input.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [focusSearch]);

  useEffect(() => {
    const ac = new AbortController();
    setCategories(initial);
    setCourses(initial);
    for (const [url, update] of [
      [courseEndpoints.COURSE_CATEGORIES_API, setCategories],
      [courseEndpoints.GET_ALL_COURSE_API, setCourses],
    ]) {
      fetchCollection(url, ac.signal).then(
        values => { if (!ac.signal.aborted) update({ status: "ready", values }); },
        () => { if (!ac.signal.aborted) update({ status: "error", values: [] }); },
      );
    }
    return () => ac.abort();
  }, [attempt]);

  function updateQuery(q) {
    const next = new URLSearchParams(params);
    if (q) next.set("q", q);
    else next.delete("q");
    setParams(next, { replace: true });
  }

  const normalized = cleanName(query).toLowerCase();
  const matches = (...parts) => !normalized || parts.join(" ").toLowerCase().includes(normalized);
  const categoryRows = categories.values.filter(category => cleanName(category.name) &&
    matches(category.name, cleanName(category.description)));
  const courseRows = courses.values.filter(course => typeof course._id === "string" && cleanName(course.courseName) &&
    matches(course.courseName, instructorName(course.instructor)));
  const demos = demoTracks.filter(track => matches(track.name));
  const hasError = categories.status === "error" || courses.status === "error";
  const waiting = categories.status === "loading" || courses.status === "loading";

  return (
    <section className="hive-catalog" aria-labelledby={id + "-heading"}>
      <header>
        <p className="hive-catalog__label">West wing · Course directory</p>
        <h1 id={id + "-heading"}>The classrooms</h1>
        <p>Find a course or step into a subject wing.</p>
      </header>
      <label className="hive-catalog__search" htmlFor={id + "-query"}>
        <FiSearch aria-hidden="true" />
        <span className="hive-catalog__sr">Search courses and subjects</span>
        <input id={id + "-query"} ref={input} type="search" value={query}
          onChange={event => updateQuery(event.target.value)} placeholder="Search courses and subjects" />
      </label>
      <div aria-live="polite" className="hive-catalog__status">
        {waiting && <p>Opening the course directory…</p>}
        {hasError && <div className="hive-catalog__notice">
          <p>{categories.status === "error" && courses.status === "error"
            ? "The live directory isn’t available right now."
            : "Part of the live directory couldn’t load."}</p>
          <button type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button>
        </div>}
      </div>
      {!!categoryRows.length && <section aria-label="Subject wings">
        <h2>Subject wings</h2>
        <ul className="hive-catalog__doors">
          {categoryRows.map(category => <li key={category._id || category.name}>
            <Link to={"/catalog/" + encodeURIComponent(category.name)}>
              <FiBookOpen aria-hidden="true" />
              <span>{category.name}</span>
              <FiArrowUpRight aria-hidden="true" />
            </Link>
          </li>)}
        </ul>
      </section>}
      {courses.status === "ready" && <section aria-label="Published courses">
        <h2>Open classrooms</h2>
        {!courseRows.length && <p>{query ? "No courses match this search." : "No courses are listed yet."}</p>}
        <ul className="hive-catalog__courses">
          {courseRows.map(course => <li key={course._id}>
            <Link to={"/courses/" + encodeURIComponent(course._id)}>
              {course.thumbnail && typeof course.thumbnail === "string" &&
                <img loading="lazy" decoding="async" src={course.thumbnail} alt="" width="64" height="48" />}
              <span>
                <strong>{course.courseName}</strong>
                <small>{[instructorName(course.instructor), priceLabel(course.price)].filter(Boolean).join(" · ")}</small>
              </span>
              <FiArrowUpRight aria-hidden="true" />
            </Link>
          </li>)}
        </ul>
      </section>}
      {categories.status === "error" && <section aria-label="Sample subject wings">
        <h2>Explore sample wings</h2>
        <p>These are previews, not live course listings.</p>
        {!demos.length && <p>No sample subjects match this search.</p>}
        <ul className="hive-catalog__doors">
          {demos.map(track => <li key={track.name}><Link to={"/catalog/" + encodeURIComponent(track.name) + "?sample=1"}>
            <FiBookOpen aria-hidden="true" /><span>{track.name}</span><FiArrowUpRight aria-hidden="true" />
          </Link></li>)}
        </ul>
      </section>}
    </section>
  );
}
