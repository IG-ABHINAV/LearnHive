import React from "react";
import { BsFillChatRightDotsFill } from "react-icons/bs";
import { BsGlobeAmericas } from "react-icons/bs";
import { IoIosCall } from "react-icons/io";
import ContactUsForm from "../components/ContactPage/ContactUsForm";
import Footer from "../components/common/Footer";
import ReviewSlider from "../components/common/ReviewSlider";
const ContactPage = () => {
  const contactData = [
    {
      title: "Chat on us",
      desc: "Our friendly team is here to help.",
      address: "info@LearnHive.com",
    },
    {
      title: "Visit us",
      desc: "Come and say hello at our office HQ.",
      address:
        "Akshya Nagar 1st Block 1st Cross, Rammurthy nagar, Bangalore-560016",
    },
    {
      title: "Call us",
      desc: "Mon - Fri From 8am to 5pm",
      address: "+123 456 7869",
    },
  ];
  return (
    <div className="overflow-hidden">
      <section className="border-b border-line bg-surface-warm py-14 sm:py-20">
        <div className="mx-auto w-11/12 max-w-maxContent">
          <p className="section-kicker">Talk with the hive</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight text-ink sm:text-5xl">A helpful conversation is one message away.</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-ink-soft">Ask about learning paths, platform access, or bringing LearnHive to your team. We will point you in the right direction.</p>
        </div>
      </section>
      <div className="mx-auto my-14 flex w-11/12 max-w-maxContent flex-col justify-between gap-8 lg:my-20 lg:flex-row">
        <div className="lg:w-[40%]">
          <div className="flex flex-col gap-3 rounded-[28px] border border-line bg-surface p-4 shadow-card lg:p-6">
            {contactData.map((data, index) => (
              <div
                className="flex flex-col gap-[2px] rounded-2xl p-4 text-sm text-ink-soft transition-colors hover:bg-surface-warm"
                key={index}
              >
                <div className="flex flex-row items-center gap-3">
                  {index === 0 && (
                    <BsFillChatRightDotsFill className=" h-6 w-6" />
                  )}
                  {index === 1 && <BsGlobeAmericas className=" h-6 w-6" />}
                  {index === 2 && <IoIosCall className=" h-6 w-6" />}
                  <h2 className="text-lg font-semibold text-ink">
                    {data.title}
                  </h2>
                </div>
                <p className="font-medium">{data.desc}</p>
                <p className="font-semibold">{data.address}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:w-[60%]">
          <div className="card flex flex-col gap-3 p-7 lg:p-12">
            <h2 className="text-4xl leading-10 font-semibold text-ink">
              Got a Idea? We've got the skills. Let's team up
            </h2>
            <p className="text-ink-soft">
              Tell us more about yourself and what you're got in mind.
            </p>
            <div className=" mt-7">
              <ContactUsForm />
            </div>
          </div>
        </div>
      </div>

      <div className="relative mx-auto mb-20 flex w-11/12 max-w-maxContent flex-col items-center justify-between gap-8 rounded-[32px] bg-[#0f1d2c] p-6 text-white sm:p-10">
        <h2 className="mt-2 text-center text-4xl font-semibold">
          Reviews From Other Learners
        </h2>
        <ReviewSlider />
      </div>

      <Footer />
    </div>
  );
};

export default ContactPage;
