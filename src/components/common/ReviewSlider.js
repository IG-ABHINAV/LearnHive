import React, { useEffect, useState } from "react";
import ReactStars from "react-rating-stars-component";
import { FaStar } from "react-icons/fa";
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
    <div className="grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {reviews.slice(0, 3).map((review, index) => (
            <article key={`${review?.user?.email || review?.user?.firstName || "learner"}-${index}`} className="flex min-h-[238px] h-full flex-col gap-4 rounded-3xl border border-line bg-surface p-6 shadow-card transition-transform duration-300 hover:-translate-y-1">
              <div className="flex items-center gap-4">
                <img
                  src={
                    review?.user?.image
                      ? review.user.image
                      : `https://api.dicebear.com/5.x/initials/svg?seed=${review?.user?.firstName} ${review?.user?.lastName}`
                  }
                  alt={`${review?.user?.firstName} ${review?.user?.lastName}`}
                  className="h-11 w-11 rounded-2xl border border-line object-cover"
                />
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-ink">{`${review?.user?.firstName} ${review?.user?.lastName}`}</h2>
                  <p className="text-xs uppercase tracking-[0.18em] text-grape-500">
                    {review?.course?.courseName}
                  </p>
                </div>
              </div>

              <p className="text-sm leading-7 text-ink-soft">
                {review?.review?.split(" ").length > truncateWords
                  ? `${review.review
                      .split(" ")
                      .slice(0, truncateWords)
                      .join(" ")}...`
                  : review?.review}
              </p>

              <div className="mt-auto flex items-center gap-2">
                <span className="text-sm font-semibold text-brand-600">
                  {Number(review?.rating || 0).toFixed(1)}
                </span>
                <ReactStars
                  count={5}
                  value={review?.rating}
                  size={18}
                  edit={false}
                  activeColor="#fb6a56"
                  emptyIcon={<FaStar />}
                  fullIcon={<FaStar />}
                />
              </div>
            </article>
        ))}
    </div>
  );
}

export default ReviewSlider;
