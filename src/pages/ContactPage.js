import { Link, useSearchParams } from "react-router-dom";
import { FiMail } from "react-icons/fi";
import ContactUsForm from "../components/ContactPage/ContactUsForm";
import "../hive/hive-info.css";

export default function ContactPage() {
  const [params] = useSearchParams();
  const teaching = params.get("topic") === "teaching";

  return (
    <section className="hive-info" aria-labelledby="hive-contact-heading">
      <header>
        <p className="hive-info__stamp"><FiMail aria-hidden="true" /> Atrium · Message desk</p>
        <h1 id="hive-contact-heading">{teaching ? "Teach at LearnHive" : "Leave a message"}</h1>
        <p>{teaching
          ? "Interested in teaching? Tell us the topic, who it’s for, and what students will be able to do."
          : "Ask about your account, a course, or teaching at LearnHive."}</p>
      </header>
      <div className="hive-info__letter"><ContactUsForm /></div>
      <Link className="hive-info__link" to="/">Back to the atrium</Link>
    </section>
  );
}
