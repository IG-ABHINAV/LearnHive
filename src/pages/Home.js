import React from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiClock,
  FiLayers,
  FiMessageCircle,
  FiPlayCircle,
  FiTarget,
  FiTrendingUp,
} from "react-icons/fi";
import Banner from "../assets/Images/banner.mp4";
import CompareImage from "../assets/Images/Compare_with_others.png";
import ProgressImage from "../assets/Images/Know_your_progress.png";
import PlanImage from "../assets/Images/Plan_your_lessons.png";
import InstructorImage from "../assets/Images/Instructor.png";
import CTAButton from "../components/core/HomePage/Button";
import Footer from "../components/common/Footer";
import ReviewSlider from "../components/common/ReviewSlider";
import HorizontalLearningRail from "../components/core/HomePage/HorizontalLearningRail";

const metrics = [
  { value: "12k+", label: "learners in guided cohorts" },
  { value: "3.7x", label: "better completion momentum" },
  { value: "<24h", label: "mentor response window" },
];

const featureCards = [
  {
    icon: FiTarget,
    title: "Sprint-driven learning",
    description:
      "Each path is shaped around weekly outputs, not passive video bingeing.",
    tone: "bg-[#f7f3ea] text-richblack-900",
  },
  {
    icon: FiMessageCircle,
    title: "Feedback with signal",
    description:
      "Project reviews point at what to fix next, so practice compounds instead of stalling.",
    tone: "bg-[#79c7ff] text-richblack-900",
  },
  {
    icon: FiTrendingUp,
    title: "Progress you can feel",
    description:
      "Visible learning loops keep momentum high from the first sprint to the final portfolio push.",
    tone: "bg-[#ffb347] text-richblack-900",
  },
];

const learningLoop = [
  {
    step: "01",
    title: "Pick a focused track",
    description:
      "Choose a pathway built around one outcome, one tempo, and one skill stack at a time.",
  },
  {
    step: "02",
    title: "Practice in weekly labs",
    description:
      "Ship small but real deliverables with structure, checkpoints, and mentor office hours.",
  },
  {
    step: "03",
    title: "Turn effort into proof",
    description:
      "Collect polished projects, public confidence, and artifacts you can actually show to teams.",
  },
];

const studioNotes = [
  {
    label: "Mentor desk",
    copy: "Recorded walkthroughs, code notes, and personal checkpoints inside every sprint.",
  },
  {
    label: "Practice map",
    copy: "Clear next steps across projects, revision loops, and portfolio-ready milestones.",
  },
];

const Home = () => {
  return (
    <div className="home-shell">
      <section className="mx-auto w-11/12 max-w-maxContent py-8 lg:py-10">
        <div className="grid gap-10 rounded-[36px] border border-white/10 bg-[#0f1d2c] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.32)] lg:grid-cols-[1.05fr_0.95fr] lg:p-10">
          <div className="space-y-8 reveal-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#79c7ff]/40 bg-[#102739] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#cde7ff]">
              <span className="h-2 w-2 rounded-full bg-[#ffb347]"></span>
              Deliberate learning, not course clutter
            </div>

            <div className="space-y-5">
              <p className="section-kicker">Editorial learning platform</p>
              <h1 className="max-w-3xl text-5xl leading-[0.92] text-white md:text-6xl xl:text-7xl">
                Turn scattered study into a{" "}
                <span className="bg-gradient-to-r from-[#ffb347] via-[#ff7a59] to-[#79c7ff] bg-clip-text text-transparent">
                  career-ready practice system
                </span>
                .
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-richblack-100">
                LearnHive now feels less like a generic LMS and more like a
                modern studio for serious learners: guided sprints, mentor
                feedback, and a visual rhythm that keeps you moving.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <CTAButton active={true} linkto="/signup">
                Build your first sprint
              </CTAButton>

              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:border-[#79c7ff] hover:text-[#79c7ff]"
              >
                Explore the studio
                <FiArrowRight />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-[24px] border border-white/10 bg-white/5 p-4"
                >
                  <p className="text-3xl font-bold text-white">{metric.value}</p>
                  <p className="mt-2 text-sm leading-6 text-richblack-100">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative reveal-up">
            <div className="animate-float-slow absolute -left-3 top-8 hidden h-24 w-24 rounded-[28px] bg-[#ff7a59] blur-[2px] md:block"></div>
            <div className="animate-float-slow absolute -right-3 bottom-10 hidden h-20 w-20 rounded-full bg-[#79c7ff] md:block"></div>

            <div className="relative rounded-[32px] border-2 border-richblack-900 bg-[#f7f3ea] p-4 text-richblack-900 shadow-[14px_14px_0px_0px_rgba(255,122,89,0.82)]">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="section-kicker">Live studio preview</p>
                  <h2 className="mt-2 text-2xl font-bold">A homepage with pulse</h2>
                </div>
                <div className="rounded-full bg-richblack-900 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-white">
                  New cadence
                </div>
              </div>

              <div className="relative overflow-hidden rounded-[28px] border-2 border-richblack-900">
                <video className="aspect-[4/3] w-full object-cover" muted loop autoPlay>
                  <source src={Banner} type="video/mp4" />
                </video>
                <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-richblack-900">
                  <FiPlayCircle className="text-base" />
                  Cohort walk-through
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {studioNotes.map((note) => (
                  <div
                    key={note.label}
                    className="rounded-[24px] border border-richblack-900/10 bg-white p-4 shadow-[0_18px_40px_rgba(7,18,28,0.08)]"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ff7a59]">
                      {note.label}
                    </p>
                    <p className="mt-3 text-sm leading-6 text-richblack-700">
                      {note.copy}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute -bottom-6 right-4 hidden max-w-[220px] rounded-[28px] border-2 border-richblack-900 bg-[#79c7ff] p-4 text-richblack-900 shadow-[10px_10px_0px_0px_rgba(7,18,28,0.82)] lg:block">
              <p className="text-xs font-semibold uppercase tracking-[0.2em]">
                Feedback rhythm
              </p>
              <p className="mt-2 text-3xl font-bold">&lt; 24 hrs</p>
              <p className="mt-1 text-sm leading-6">
                for mentor notes once the lab work is submitted.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-11/12 max-w-maxContent py-8">
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="rounded-[32px] border-2 border-richblack-900 bg-[#f7f3ea] p-8 text-richblack-900 shadow-[14px_14px_0px_0px_rgba(121,199,255,0.75)]">
            <p className="section-kicker">Why this redesign works</p>
            <h2 className="mt-4 text-4xl font-bold leading-tight">
              Glassmorphism is gone. The new direction feels more like editorial
              product design with bold depth and momentum.
            </h2>
            <p className="mt-5 text-base leading-8 text-richblack-700">
              Instead of translucent layers, the landing experience now leans on
              paper-toned panels, offset shadows, strong contrast, and
              purposeful pacing. It feels crafted, not generated.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-richblack-900/10 bg-richblack-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white">
              <FiLayers />
              Paper-depth aesthetic
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {featureCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className={`${card.tone} rounded-[30px] border-2 border-richblack-900 p-6 shadow-[10px_10px_0px_0px_rgba(7,18,28,0.82)] transition-transform duration-200 hover:-translate-y-1`}
                >
                  <div className="inline-flex rounded-full border border-richblack-900/10 bg-white/40 p-3 text-xl">
                    <Icon />
                  </div>
                  <h3 className="mt-5 text-2xl font-bold">{card.title}</h3>
                  <p className="mt-4 text-sm leading-7 text-richblack-700">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <HorizontalLearningRail />

      <section className="mx-auto w-11/12 max-w-maxContent py-8">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[34px] border border-white/10 bg-[#102739] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="section-kicker">Learning loop visualized</p>
                <h2 className="mt-2 text-4xl font-bold text-white">
                  Every sprint now has texture, proof, and a sense of movement.
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.2em] text-richblack-25">
                <FiClock />
                Weekly cadence
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
              <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/5">
                <img
                  src={CompareImage}
                  alt="Compare yourself with others"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="grid gap-4">
                <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/5">
                  <img
                    src={ProgressImage}
                    alt="Know your progress"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/5">
                  <img
                    src={PlanImage}
                    alt="Plan your lessons"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border-2 border-richblack-900 bg-[#f7f3ea] p-6 text-richblack-900 shadow-[14px_14px_0px_0px_rgba(255,179,71,0.78)]">
            <p className="section-kicker">How the flow now feels</p>
            <div className="mt-6 space-y-5">
              {learningLoop.map((item) => (
                <div
                  key={item.step}
                  className="rounded-[26px] border border-richblack-900/10 bg-white p-5 shadow-[0_18px_40px_rgba(7,18,28,0.08)]"
                >
                  <div className="flex items-start gap-4">
                    <div className="rounded-full bg-richblack-900 px-3 py-2 text-xs font-bold tracking-[0.2em] text-white">
                      {item.step}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{item.title}</h3>
                      <p className="mt-3 text-sm leading-7 text-richblack-700">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-11/12 max-w-maxContent py-8">
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="rounded-[32px] border border-white/10 bg-[#0f1d2c] p-8">
            <p className="section-kicker">Voices from the hive</p>
            <h2 className="mt-4 text-4xl font-bold leading-tight text-white">
              Designed to feel coached, clear, and alive from the first click.
            </h2>
            <p className="mt-5 text-base leading-8 text-richblack-100">
              The new visual system adds warmth and confidence, while the slider
              still pulls in real reviews whenever the API is available.
            </p>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-[#0f1d2c] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.24)]">
            <ReviewSlider />
          </div>
        </div>
      </section>

      <section className="mx-auto w-11/12 max-w-maxContent py-8 pb-14">
        <div className="grid gap-8 overflow-hidden rounded-[36px] border-2 border-richblack-900 bg-[#ffb347] p-6 text-richblack-900 shadow-[16px_16px_0px_0px_rgba(121,199,255,0.72)] lg:grid-cols-[1fr_0.8fr] lg:p-10">
          <div className="flex flex-col justify-center">
            <p className="section-kicker text-richblack-900/70">Ready for the next sprint</p>
            <h2 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">
              Launch a sharper learning experience and start building with
              intent.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-8 text-richblack-700">
              The build is now modernized, the landing experience is redesigned,
              and the frontend is ready to ship to Vercel with a cleaner, more
              current stack.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <CTAButton active={true} linkto="/signup">
                Join LearnHive
              </CTAButton>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-richblack-900/20 bg-white/40 px-5 py-3 text-sm font-semibold text-richblack-900 transition-all duration-200 hover:bg-white/60"
              >
                Talk to the team
                <FiArrowRight />
              </Link>
            </div>
          </div>

          <div className="rounded-[30px] border-2 border-richblack-900 bg-[#f7f3ea] p-4 shadow-[12px_12px_0px_0px_rgba(7,18,28,0.8)]">
            <img
              src={InstructorImage}
              alt="Instructor preview"
              className="h-full w-full rounded-[24px] object-cover"
            />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
