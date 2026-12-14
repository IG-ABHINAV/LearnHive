import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiBookOpen, FiEdit3, FiPlay, FiStar } from "react-icons/fi";
import { axiosInstance } from "../services/apiconnector";
import { ratingsEndpoints } from "../services/apis";
import "../hive/hive-info.css";

const plaques = [
  { title: "Courses", copy: "Explore subjects and see what each course covers before enrolling.", to: "/catalog", Icon: FiBookOpen },
  { title: "My Learning", copy: "Pick up where you stopped and track the lessons you complete.", to: "/dashboard/enrolled-courses", Icon: FiPlay },
  { title: "Teach", copy: "Publish lessons, arrange course sections, and see how your classes are doing.", to: "/signup?role=instructor", Icon: FiEdit3 },
];

export default function About() {
  const [reviews, setReviews] = useState({ status: "loading", data: [] });

  useEffect(() => {
    const ac = new AbortController();
    axiosInstance.get(ratingsEndpoints.REVIEWS_DETAILS_API, { signal: ac.signal, timeout: 14000 })
      .then(({ data }) => {
        if (!ac.signal.aborted) {
          setReviews(data?.success === true && Array.isArray(data.data)
            ? { status: "ready", data: data.data.filter(r => typeof r?.review === "string" && r.review.trim()).slice(0, 4) }
            : { status: "error", data: [] });
        }
      }, () => {
        if (!ac.signal.aborted) setReviews({ status: "error", data: [] });
      });
    return () => ac.abort();
  }, []);

  return (
    <section className="hive-info" aria-labelledby="hive-guide-heading">
      <header>
        <p className="hive-info__stamp">Atrium · Visitor guide</p>
        <h1 id="hive-guide-heading">Learning has a place here</h1>
        <p>LearnHive brings courses, instructors, and your next lesson into one space. Choose a wing to get started.</p>
      </header>
      <div className="hive-info__plaques">
        {plaques.map(({ title, copy, to, Icon }) => (
          <Link to={to} key={title}>
            <Icon aria-hidden="true" />
            <span><strong>{title}</strong><span>{copy}</span></span>
          </Link>
        ))}
      </div>
      <section className="hive-info__reviews" aria-label="Learner reviews" aria-live="polite">
        <h2><FiStar aria-hidden="true" /> From the learners</h2>
        {reviews.status === "loading" && <p>Opening the review book…</p>}
        {reviews.status === "error" && <p>Learner reviews aren’t available right now.</p>}
        {reviews.status === "ready" && !reviews.data.length && <p>No published reviews yet.</p>}
        {reviews.data.map((r, i) => <blockquote key={r._id || i}><p>{r.review}</p>
          <footer>{[r.user?.firstName, r.user?.lastName].filter(x => typeof x === "string").join(" ") || "Learner"}</footer>
        </blockquote>)}
      </section>
      <Link to="/contact" className="hive-info__link">Visit the message desk</Link>
    </section>
  );
}
