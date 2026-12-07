export type ServiceCategory =
  | "All"
  | "Pain & Spine"
  | "Sports & Ortho"
  | "Post-Surgery"
  | "Specialized";

export interface TherapyService {
  id: string;
  title: string;
  category: Exclude<ServiceCategory, "All">;
  duration: string;
  priceRange: string;
  shortDesc: string;
  conditions: string[];
  highlight?: string;
}

export const SERVICES: TherapyService[] = [
  {
    id: "back-neck-pain",
    title: "Back, Neck & Spine Care",
    category: "Pain & Spine",
    duration: "45 mins",
    priceRange: "₹600 – ₹800",
    shortDesc:
      "Targeted manual therapy, posture correction, and decompression for chronic and acute spinal discomfort.",
    conditions: ["Slip Disc / Sciatica", "Cervical Spondylosis", "Tech Neck", "Lower Back Stiffness"],
    highlight: "Most Requested",
  },
  {
    id: "orthopedic-rehab",
    title: "Orthopedic & Joint Rehabilitation",
    category: "Sports & Ortho",
    duration: "45 mins",
    priceRange: "₹600 – ₹800",
    shortDesc:
      "Restore joint mobility, reduce inflammation, and rebuild strength around knees, shoulders, and hips.",
    conditions: ["Frozen Shoulder", "Knee Osteoarthritis", "Tennis Elbow", "Plantar Fasciitis"],
  },
  {
    id: "sports-injury",
    title: "Sports Injury & Performance Rehab",
    category: "Sports & Ortho",
    duration: "50 mins",
    priceRange: "₹700 – ₹900",
    shortDesc:
      "Biomechanics assessment, agility progression, and taping to get athletes safely back to peak performance.",
    conditions: ["ACL / Ligament Sprains", "Muscle Tears", "Runner's Knee", "Rotator Cuff Strain"],
  },
  {
    id: "post-surgical",
    title: "Post-Surgical Rehabilitation",
    category: "Post-Surgery",
    duration: "45–60 mins",
    priceRange: "₹700 – ₹1,000",
    shortDesc:
      "Structured, phased recovery protocols following orthopedic surgeries to regain full range of motion safely.",
    conditions: ["Total Knee Replacement", "Hip Replacement", "Spine Surgery Rehab", "Fracture Stiffness"],
  },
  {
    id: "dry-needling-manual",
    title: "Dry Needling, Cupping & IASTM",
    category: "Specialized",
    duration: "40 mins",
    priceRange: "₹700 – ₹900",
    shortDesc:
      "Advanced myofascial release techniques to unlock stubborn trigger points and accelerate tissue healing.",
    conditions: ["Myofascial Trigger Points", "Tight Hamstrings", "Chronic Muscle Knots", "IT Band Syndrome"],
  },
  {
    id: "home-visit",
    title: "Home Visit Physiotherapy",
    category: "Specialized",
    duration: "45 mins",
    priceRange: "₹1,000 – ₹1,400",
    shortDesc:
      "One-on-one physiotherapy in the comfort of your home for seniors, post-op patients, or limited mobility.",
    conditions: ["Geriatric Mobility", "Stroke / Neuro Rehab", "Bedridden Care", "Post-Op Home Recovery"],
    highlight: "Doorstep Care",
  },
];

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  "All",
  "Pain & Spine",
  "Sports & Ortho",
  "Post-Surgery",
  "Specialized",
];
