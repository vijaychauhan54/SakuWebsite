export interface GoogleReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  treatment: string;
  text: string;
  verifiedSource: "Google Review";
}

export const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    id: "rev-1",
    author: "Ananya Sharma",
    rating: 5,
    date: "2 weeks ago",
    treatment: "Cervical & Neck Pain",
    text: "Dr. Sakshi Bhati is extraordinarily patient and knowledgeable. My severe neck stiffness from desk work improved within 4 sessions, and she taught me simple daily stretches that kept the pain away.",
    verifiedSource: "Google Review",
  },
  {
    id: "rev-2",
    author: "Rohan Verma",
    rating: 5,
    date: "1 month ago",
    treatment: "Sports Knee Rehab",
    text: "After my ACL sprain I was worried I wouldn't run again. Dr. Sakshi built a step-by-step strength plan that got me back on the track safely. Clean clinic and punctual appointments.",
    verifiedSource: "Google Review",
  },
  {
    id: "rev-3",
    author: "Meena Kapoor",
    rating: 5,
    date: "1 month ago",
    treatment: "Post-Surgery Home Visit",
    text: "We booked home visits for my mother's knee replacement recovery. Dr. Sakshi was gentle, encouraging, and always on time. My mother is walking independently now—forever grateful!",
    verifiedSource: "Google Review",
  },
  {
    id: "rev-4",
    author: "Vikram Malhotra",
    rating: 5,
    date: "2 months ago",
    treatment: "Lower Back & Sciatica",
    text: "Best physiotherapist in town. She explains *why* the pain is happening instead of just putting machines on you. Dry needling + manual therapy worked wonders for my sciatica.",
    verifiedSource: "Google Review",
  },
];
