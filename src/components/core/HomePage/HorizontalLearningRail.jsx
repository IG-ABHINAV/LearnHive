import { useEffect, useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiCode, FiCompass, FiPenTool, FiShield, FiUsers, FiZap, FiBriefcase } from "react-icons/fi";

const cards = [
  { number: "01", title: "Build in public", copy: "Turn each weekly lesson into something you can share.", icon: FiCode, tone: "bg-brand-50" },
  { number: "02", title: "Find your direction", copy: "Explore tracks that match the work you want to do next.", icon: FiCompass, tone: "bg-mint-100" },
  { number: "03", title: "Make it memorable", copy: "Craft interfaces, systems, and stories with intention.", icon: FiPenTool, tone: "bg-amber-100" },
  { number: "04", title: "Grow with confidence", copy: "Practice the skills that make your next move feel possible.", icon: FiShield, tone: "bg-grape-100" },
  { number: "05", title: "Learn with peers", copy: "Use shared momentum to keep a difficult week from becoming a pause.", icon: FiUsers, tone: "bg-brand-100" },
  { number: "06", title: "Ship faster", copy: "Use clear feedback loops to move from a rough idea to useful proof.", icon: FiZap, tone: "bg-mint-100" },
  { number: "07", title: "Show your work", copy: "Leave each sprint with evidence that makes your next application stronger.", icon: FiBriefcase, tone: "bg-amber-100" },
];

export default function HorizontalLearningRail() {
  const railRef = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return undefined;

    const updateProgress = () => {
      const maxScroll = rail.scrollWidth - rail.clientWidth;
      setProgress(maxScroll > 0 ? (rail.scrollLeft / maxScroll) * 100 : 0);
    };
    const handleWheel = (event) => {
      if (Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
      const maxScroll = rail.scrollWidth - rail.clientWidth;
      const atStart = rail.scrollLeft <= 1;
      const atEnd = rail.scrollLeft >= maxScroll - 1;
      if ((event.deltaY < 0 && atStart) || (event.deltaY > 0 && atEnd)) return;
      event.preventDefault();
      rail.scrollBy({ left: event.deltaY * 1.15, behavior: "smooth" });
    };

    updateProgress();
    rail.addEventListener("scroll", updateProgress, { passive: true });
    rail.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("resize", updateProgress);
    return () => {
      rail.removeEventListener("scroll", updateProgress);
      rail.removeEventListener("wheel", handleWheel);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  const moveRail = (direction) => {
    railRef.current?.scrollBy({ left: direction * 420, behavior: "smooth" });
  };

  return (
    <section className="overflow-hidden py-12 sm:py-16">
      <div className="mx-auto mb-7 flex w-11/12 max-w-maxContent flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-kicker">Explore by moving sideways</p>
          <h2 className="mt-3 max-w-xl text-3xl font-semibold leading-tight text-ink sm:text-4xl">Scroll through the learning moves that matter.</h2>
        </div>
        <div className="flex items-center gap-3">
          <p className="max-w-xs text-sm leading-6 text-ink-muted">Use your mouse wheel or trackpad here to move across the rail.</p>
          <button type="button" onClick={() => moveRail(-1)} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-ink transition hover:border-brand-300 hover:text-brand-600" aria-label="Previous learning move"><FiArrowLeft /></button>
          <button type="button" onClick={() => moveRail(1)} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-ink transition hover:border-brand-300 hover:text-brand-600" aria-label="Next learning move"><FiArrowRight /></button>
        </div>
      </div>
      <div ref={railRef} className="horizontal-learning-rail flex snap-x snap-mandatory gap-5 overflow-x-auto px-[calc((100vw-91.6667%)/2)] pb-5 pt-2">
        {cards.map(({ number, title, copy, icon: Icon, tone }) => (
          <article key={number} className={`${tone} min-w-[280px] snap-start rounded-[30px] border border-ink/10 p-6 shadow-card transition-transform duration-300 hover:-translate-y-2 sm:min-w-[340px]`}>
            <div className="flex items-start justify-between">
              <span className="font-mono text-xs font-bold tracking-[0.2em] text-ink-muted">{number}</span>
              <span className="rounded-full border border-ink/10 bg-white/60 p-3 text-xl text-ink"><Icon /></span>
            </div>
            <h3 className="mt-12 text-2xl font-semibold text-ink">{title}</h3>
            <p className="mt-3 max-w-[26ch] leading-7 text-ink-soft">{copy}</p>
            <span className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-ink">See the pathway <FiArrowUpRight /></span>
          </article>
        ))}
      </div>
      <div className="mx-auto h-1.5 w-11/12 max-w-maxContent overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-brand-500 transition-[width] duration-200" style={{ width: `${Math.max(progress, 12)}%` }} />
      </div>
    </section>
  );
}
