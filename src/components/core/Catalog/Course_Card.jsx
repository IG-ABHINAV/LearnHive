import React, { useEffect, useState } from 'react'
import RatingStars from '../../common/RatingStars'
import GetAvgRating from '../../../utils/avgRating';
import { Link } from 'react-router-dom';

const Course_Card = ({course, Height}) => {


    const [avgReviewCount, setAvgReviewCount] = useState(0);

    useEffect(()=> {
        const count = GetAvgRating(course.ratingAndReviews);
        setAvgReviewCount(count);
    },[course])


    
  return (
    <div className="group h-full">
        <Link to={course?.isDemo ? "/signup" : `/courses/${course._id}`}>
            <div className="h-full overflow-hidden rounded-[24px] border border-line bg-surface shadow-soft transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lift">
                <div className="overflow-hidden rounded-t-[24px] bg-surface-warm">
                    <img 
                        src={course?.thumbnail}
                        alt='course ka thumbnail'
                        className={`${Height} w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]`}
                    />
                </div>
                <div className="flex flex-col gap-2 p-5">
                    <p className="text-xl font-semibold text-ink">{course?.courseName}</p>
                    <p className="text-sm text-ink-muted">{course?.instructor?.firstName} {course?.instructor?.lastName} </p>
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-brand-600">{avgReviewCount || 0}</span>
                        <RatingStars Review_Count={avgReviewCount} />
                        <span className="text-ink-muted">{course?.ratingAndReviews?.length} Ratings</span>
                    </div>
                    <p className="mt-2 text-xl font-bold text-ink">₹ {course?.price}</p>
                </div>
            </div>
        </Link>

      
    </div>
  )
}

export default Course_Card
