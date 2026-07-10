import React from "react";
import HighlightText from "../components/core/HomePage/HighlightText";
import BannerImage1 from "../assets/Images/aboutus1.webp";
import BannerImage2 from "../assets/Images/aboutus2.webp";
import BannerImage3 from "../assets/Images/aboutus3.webp";
import Quote from "../components/core/AboutPage/Quote";
import FoundingStory from "../assets/Images/FoundingStory.png";
import StatsComponent from "../components/core/AboutPage/Stats";
import LearningGrid from "../components/core/AboutPage/LearningGrid";
import ContactFormSection from "../components/core/AboutPage/ContactFormSection";
import Footer from "../components/common/Footer";
import ReviewSlider from "../components/common/ReviewSlider";

const About = () => {
  return (
    <div className="legacy-ui">
      {/* section 1 */}
      <section className="relative overflow-hidden bg-[#0f1d2c] py-16 sm:py-24">
        <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-grape-500/20 blur-3xl" />
        <div className="relative mx-auto w-11/12 max-w-maxContent text-center text-white">
          <header className="mx-auto max-w-4xl">
            <p className="section-kicker !text-[#ffb347]">Why LearnHive exists</p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight !text-white sm:text-5xl lg:text-6xl">
              Better learning starts with a
              <span className="block bg-gradient-to-r from-[#ffb347] via-[#ff7a59] to-[#79c7ff] bg-clip-text text-transparent"> brighter future.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#d7dfeb] sm:text-lg">
              LearnHive turns curiosity into visible progress with practical pathways, human feedback, and a community that keeps learners moving.
            </p>
          </header>
          <div className="mt-12 grid gap-4 sm:grid-cols-3 sm:gap-6">
            {[BannerImage1, BannerImage2, BannerImage3].map((image, index) => (
              <div key={image} className={`overflow-hidden rounded-[28px] border border-white/10 shadow-lift ${index === 1 ? "sm:translate-y-8" : ""}`}>
                <img src={image} alt="Learner at work" className="h-56 w-full object-cover sm:h-72" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* section 2 */}

      <section className="border-b border-line bg-surface-warm">
        <div className="mx-auto flex w-11/12 max-w-maxContent flex-col justify-between gap-10 text-richblack-500">
          <div className="h-[52px] sm:h-[80px]"></div>
          <Quote />
        </div>
      </section>

      {/* section 3 */}

      <section>
        <div className="mx-auto flex w-11/12 max-w-maxContent flex-col justify-between gap-10 text-richblack-500">
          {/* foudning story wala div */}
          <div className="flex flex-col items-center gap-10 lg:flex-row justify-between ">
            {/* founding story left box */}
            <div className="my-24 flex lg:w-[50%] flex-col gap-10">
              <h1 className="bg-gradient-to-br from-[#833AB4] via-[#FD1D1D] to-[#FCB045] bg-clip-text text-4xl font-semibold text-transparent lg:w-[70%] ">
                Our Founding Story
              </h1>

              <p className="text-base font-medium text-richblack-300 lg:w-[95%]">
                Our e-learning platform was born out of a shared vision and
                passion for transforming education. It all began with a group of
                educators, technologists, and lifelong learners who recognized
                the need for accessible, flexible, and high-quality learning
                opportunities in a rapidly evolving digital world.
              </p>

              <p className="text-base font-medium text-richblack-300 lg:w-[95%]">
                As experienced educators ourselves, we witnessed firsthand the
                limitations and challenges of traditional education systems. We
                believed that education should not be confined to the walls of a
                classroom or restricted by geographical boundaries. We
                envisioned a platform that could bridge these gaps and empower
                individuals from all walks of life to unlock their full
                potential.
              </p>
            </div>
            {/* foudning story right box */}
            <div>
              <img
                className="shadow-[0_0_20px_0] shadow-[#FC6767]"
                src={FoundingStory}
              />
            </div>
          </div>

          {/* vision and mission wala parent div */}
          <div className="flex flex-col items-center lg:gap-10 lg:flex-row justify-between">
            {/* left box */}
            <div className="my-24 flex lg:w-[40%] flex-col gap-10">
              <h1 className="bg-gradient-to-b from-[#FF512F] to-[#F09819] bg-clip-text text-4xl font-semibold text-transparent lg:w-[70%] ">
                Our Vision
              </h1>
              <p className="text-base font-medium text-richblack-300 lg:w-[95%]">
                With this vision in mind, we set out on a journey to create an
                e-learning platform that would revolutionize the way people
                learn. Our team of dedicated experts worked tirelessly to
                develop a robust and intuitive platform that combines
                cutting-edge technology with engaging content, fostering a
                dynamic and interactive learning experience.
              </p>
            </div>

            {/* right box */}
            <div className="my-24 flex lg:w-[40%] flex-col gap-10">
              <h1 className="bg-gradient-to-b from-[#1FA2FF] via-[#12D8FA] to-[#A6FFCB] text-transparent bg-clip-text text-4xl font-semibold lg:w-[70%] ">
                Our Mission
              </h1>
              <p className="text-base font-medium text-richblack-300 lg:w-[95%]">
                Our mission goes beyond just delivering courses online. We
                wanted to create a vibrant community of learners, where
                individuals can connect, collaborate, and learn from one
                another. We believe that knowledge thrives in an environment of
                sharing and dialogue, and we foster this spirit of collaboration
                through forums, live sessions, and networking opportunities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* section 4 */}
      <StatsComponent />

      {/* section 5 */}
      <section className="mx-auto mt-20 flex w-11/12 max-w-maxContent flex-col justify-between gap-10 text-white">
        <LearningGrid />
        <ContactFormSection />
      </section>

      <section className="mx-auto my-20 w-11/12 max-w-maxContent overflow-hidden rounded-[32px] bg-[#0f1d2c] p-6 text-white shadow-lift sm:p-10">
        {/* Reviws from Other Learner */}
        <h2 className="mb-8 text-center text-3xl font-semibold sm:text-4xl">
          Reviews from other learners
        </h2>
        <ReviewSlider />
      </section>
      <Footer />
    </div>
  );
};

export default About;
