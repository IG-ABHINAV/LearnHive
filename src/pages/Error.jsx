import { Link } from "react-router-dom";
import "../hive/hive-info.css";

export default function ErrorPage() {
  return (
    <section className="hive-info">
      <header>
        <p className="hive-info__stamp">Room not found</p>
        <h1>This doorway is closed</h1>
        <p>The link may be outdated. The other wings are still open.</p>
      </header>
      <div className="hive-info__plaques">
        <Link to="/">Return to the atrium</Link><Link to="/catalog">Browse courses</Link>
      </div>
    </section>
  );
}
