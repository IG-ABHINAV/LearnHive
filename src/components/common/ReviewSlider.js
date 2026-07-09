import React, { useEffect, useState } from "react";
import ReactStars from "react-rating-stars-component";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/pagination";
import { FaStar } from "react-icons/fa";
import { Autoplay, FreeMode } from "swiper/modules";
import { apiConnector } from "../../services/apiconnector";
import { ratingsEndpoints } from "../../services/apis";

const fallbackReviews = [
  {
    user: { firstName: "Aarav", lastName: "Sharma" },
    course: { courseName: "Frontend Sprint" },
    review:
      "The weekly sprint structure made me ship real projects again instead of endlessly collecting tutorials.",
    rating: 4.9,
  },
  {
    user: { firstName: "Sara", lastName: "Khan" },
    course: { courseName: "Data Foundations" },
    review:
      "The feedback loop feels human. I always knew what to improve next and never felt stuck for long.",
    rating: 4.8,
  },
  {
    user: { firstName: "Nikhil", lastName: "Patel" },
    course: { courseName: "System Design Lab" },
    review:
      "I came for interview prep and stayed for the mentor notes. They were specific, direct, and actually useful.",
    rating: 4.9,
  },
  {
    user: { firstName: "Priya", lastName: "Menon" },
    course: { courseName: "Career Accelerator" },
    review:
      "The platform feels sharper than a typical LMS. It pushes you to practice, reflect, and finish with momentum.",
    rating: 4.7,
  },
];

function ReviewSlider() {
  const [reviews, setReviews] = useState(fallbackReviews);
  const truncateWords = 18;

  useEffect(() => {
    const loadReviews = async () => {
      try {
        const { data } = await apiConnector(
          "GET",
          ratingsEndpoints.REVIEWS_DETAILS_API
        );

        if (data?.success && data?.data?.length) {
          setReviews(data.data);
        }
      } catch (error) {
        setReviews(fallbackReviews);
      }
    };

    loadReviews();
  }, []);

  return (
    <div className="review-carousel text-white">
      <Swiper
        slidesPerView={1.1}
        spaceBetween={18}
        loop={reviews.length > 2}
        freeMode={true}
        autoplay={{
          delay: 2600,
          disableOnInteraction: false,
        }}
        breakpoints={{
          640: {
            slidesPerView: 1.5,
          },
          768: {
            slidesPerView: 2.1,
          },
          1200: {
            slidesPerView: 2.8,
          },
        }}
        modules={[FreeMode, Autoplay]}
        className="w-full"
      >
        {reviews.map((review, index) => (
          <SwiperSlide key={index} className="h-auto">
            <div className="flex h-full flex-col gap-4 rounded-[28px] border border-white/10 bg-[#132335] p-5 text-richblack-25 shadow-[0_18px_45px_rgba(0,0,0,0.22)]">
              <div className="flex items-center gap-4">
                <img
                  src={
                    review?.user?.image
                      ? review.user.image
                      : `https://api.dicebear.com/5.x/initials/svg?seed=${review?.user?.firstName} ${review?.user?.lastName}`
                  }
                  alt={`${review?.user?.firstName} ${review?.user?.lastName}`}
                  className="h-11 w-11 rounded-2xl border border-white/10 object-cover"
                />
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-white">{`${review?.user?.firstName} ${review?.user?.lastName}`}</h2>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#79c7ff]">
                    {review?.course?.courseName}
                  </p>
                </div>
              </div>

              <p className="text-sm leading-7 text-richblack-100">
                {review?.review?.split(" ").length > truncateWords
                  ? `${review.review
                      .split(" ")
                      .slice(0, truncateWords)
                      .join(" ")}...`
                  : review?.review}
              </p>

              <div className="mt-auto flex items-center gap-2">
                <span className="text-sm font-semibold text-[#ffb347]">
                  {Number(review?.rating || 0).toFixed(1)}
                </span>
                <ReactStars
                  count={5}
                  value={review?.rating}
                  size={18}
                  edit={false}
                  activeColor="#ffb347"
                  emptyIcon={<FaStar />}
                  fullIcon={<FaStar />}
                />
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

export default ReviewSlider;
