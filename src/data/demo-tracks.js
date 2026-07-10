import WebImage from "../assets/Images/Plan_your_lessons.png";
import DataImage from "../assets/Images/Know_your_progress.png";
import DevOpsImage from "../assets/Images/Compare_with_others.png";
import DesignImage from "../assets/Images/Instructor.png";

export const demoTracks = [
  "Web Development",
  "Data Science",
  "DevOps",
  "UI UX Design",
  "Product Management",
  "Cybersecurity",
  "Mobile Development",
  "Career Skills",
].map((name) => ({ name }));

const images = [WebImage, DataImage, DevOpsImage, DesignImage];

export function getDemoCatalog(trackName) {
  const track = demoTracks.find(
    (item) => item.name.toLowerCase() === decodeURIComponent(trackName || "").toLowerCase()
  ) || demoTracks[0];

  const courses = ["Foundations", "Studio", "Portfolio Lab", "Interview Sprint"].map((suffix, index) => ({
    _id: `demo-${track.name.toLowerCase().replaceAll(" ", "-")}-${index}`,
    isDemo: true,
    courseName: `${track.name} ${suffix}`,
    instructor: { firstName: ["Maya", "Arjun", "Riya", "Kabir"][index], lastName: "Mentor" },
    ratingAndReviews: Array.from({ length: 8 + index * 6 }, () => ({ rating: 4.6 + (index % 3) / 10 })),
    price: ["1,499", "1,999", "2,499", "2,999"][index],
    thumbnail: images[index],
  }));

  return {
    success: true,
    name: track.name,
    description: `A hands-on ${track.name.toLowerCase()} pathway with focused lessons, practice prompts, and portfolio-ready work.`,
    selectedCourses: { course: courses.slice(0, 3) },
    differentCourses: { name: "Learner favourites", course: courses.slice(1) },
    mostSellingCourses: courses,
  };
}
