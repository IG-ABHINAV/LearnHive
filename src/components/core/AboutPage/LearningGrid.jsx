import React from "react";
import { FiAward, FiBriefcase, FiCheckCircle, FiCompass, FiUsers } from "react-icons/fi";
import CTAButton from "../../core/HomePage/Button";

const benefits = [
  { title: "Built for real roles", copy: "Practical curriculum shaped around the skills teams use every day.", icon: FiBriefcase, tone: "bg-brand-50" },
  { title: "Human learning loops", copy: "Clear milestones, active practice, and feedback you can use immediately.", icon: FiUsers, tone: "bg-mint-100" },
  { title: "Proof, not just progress", copy: "Turn completed work into portfolio pieces and shareable evidence.", icon: FiAward, tone: "bg-amber-100" },
  { title: "Clarity at every step", copy: "Know what to learn next and why it matters to your direction.", icon: FiCompass, tone: "bg-grape-100" },
  { title: "Ready when you are", copy: "Flexible pathways help you build confidence at a sustainable pace.", icon: FiCheckCircle, tone: "bg-surface-warm" },
];

const LearningGrid = () => (
  <section className="rounded-[36px] border border-line bg-surface p-6 shadow-card sm:p-10">
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
      <div>
        <p className="section-kicker">What makes it work</p>
        <h2 className="mt-4 text-4xl font-semibold leading-tight text-ink">Learning that meets you where you are—and takes you somewhere useful.</h2>
        <p className="mt-5 max-w-xl leading-7 text-ink-soft">LearnHive combines focused instruction, meaningful practice, and feedback designed around a real next step.</p>
        <div className="mt-7"><CTAButton active linkto="/signup">Explore pathways</CTAButton></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {benefits.map(({ title, copy, icon: Icon, tone }, index) => (
          <article key={title} className={`${tone} rounded-[24px] border border-ink/10 p-5 ${index === 4 ? "sm:col-span-2" : ""}`}>
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-ink/10 bg-white/70 text-lg text-ink"><Icon /></span>
            <h3 className="mt-5 text-lg font-semibold text-ink">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-ink-soft">{copy}</p>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default LearningGrid;
