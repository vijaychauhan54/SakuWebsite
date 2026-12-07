export interface SocialLink {
  platform: "Instagram" | "Facebook" | "YouTube" | "LinkedIn" | "WhatsApp";
  handle: string;
  url: string;
  description: string;
}

export interface ClinicHours {
  day: string;
  shortDay: string;
  dayIndex: number; // 0 = Sun, 1 = Mon, ..., 6 = Sat
  open: string; // 24h "09:00"
  close: string; // 24h "19:30"
  breakStart?: string;
  breakEnd?: string;
  isClosed: boolean;
  display: string;
}

export const CLINIC_INFO = {
  doctorName: "Dr. Sakshi Bhati",
  credentials: "BPT, MPT (Physiotherapy)",
  title: "Consultant Physiotherapist & Rehabilitation Specialist",
  clinicName: "Dr. Sakshi Bhati Physiotherapy Clinic",
  tagline: "Evidence-Based Healing, Personalized Movement & Pain-Free Living",
  experienceYears: "6+",
  patientsTreated: "2,500+",
  googleRating: 4.9,
  totalReviews: 148,
  about:
    "Dr. Sakshi Bhati is a dedicated physiotherapist committed to helping patients recover from pain, injuries, and surgeries through personalized, hands-on therapy and guided rehabilitation. Her approach combines modern manual therapy, therapeutic exercise, and patient education so you not only heal faster—you stay pain-free.",
  philosophy:
    "Every body heals differently. Instead of rushing through generic routines, we identify the root cause of your pain and craft a practical recovery plan tailored to your daily life.",
  contact: {
    phone: "+91 98765 43210",
    whatsappNumber: "919876543210", // digits only for wa.me links
    email: "care@drsakshibhatiphysio.com",
    address: "104, Wellness Square, Sector 18, Main Road",
    city: "Your City, India",
    googleMapsUrl: "https://maps.google.com/?q=Dr.+Sakshi+Bhati+Physiotherapy+Clinic",
    googleReviewUrl: "https://g.page/r/dr-sakshi-bhati-physio/review",
  },
  hours: [
    {
      day: "Monday",
      shortDay: "Mon",
      dayIndex: 1,
      open: "09:30",
      close: "20:00",
      breakStart: "13:30",
      breakEnd: "16:00",
      isClosed: false,
      display: "9:30 AM – 1:30 PM, 4:00 PM – 8:00 PM",
    },
    {
      day: "Tuesday",
      shortDay: "Tue",
      dayIndex: 2,
      open: "09:30",
      close: "20:00",
      breakStart: "13:30",
      breakEnd: "16:00",
      isClosed: false,
      display: "9:30 AM – 1:30 PM, 4:00 PM – 8:00 PM",
    },
    {
      day: "Wednesday",
      shortDay: "Wed",
      dayIndex: 3,
      open: "09:30",
      close: "20:00",
      breakStart: "13:30",
      breakEnd: "16:00",
      isClosed: false,
      display: "9:30 AM – 1:30 PM, 4:00 PM – 8:00 PM",
    },
    {
      day: "Thursday",
      shortDay: "Thu",
      dayIndex: 4,
      open: "09:30",
      close: "20:00",
      breakStart: "13:30",
      breakEnd: "16:00",
      isClosed: false,
      display: "9:30 AM – 1:30 PM, 4:00 PM – 8:00 PM",
    },
    {
      day: "Friday",
      shortDay: "Fri",
      dayIndex: 5,
      open: "09:30",
      close: "20:00",
      breakStart: "13:30",
      breakEnd: "16:00",
      isClosed: false,
      display: "9:30 AM – 1:30 PM, 4:00 PM – 8:00 PM",
    },
    {
      day: "Saturday",
      shortDay: "Sat",
      dayIndex: 6,
      open: "10:00",
      close: "17:00",
      isClosed: false,
      display: "10:00 AM – 5:00 PM",
    },
    {
      day: "Sunday",
      shortDay: "Sun",
      dayIndex: 0,
      open: "00:00",
      close: "00:00",
      isClosed: true,
      display: "Closed (Emergency Home Visits by Prior Request)",
    },
  ] as ClinicHours[],
  socials: [
    {
      platform: "Instagram",
      handle: "@dr.sakshibhati.physio",
      url: "https://instagram.com/",
      description: "Daily posture tips, stretch reels & recovery stories",
    },
    {
      platform: "YouTube",
      handle: "Dr. Sakshi Bhati Physio",
      url: "https://youtube.com/",
      description: "Guided home exercise routines & pain relief videos",
    },
    {
      platform: "Facebook",
      handle: "Dr. Sakshi Bhati Physiotherapy",
      url: "https://facebook.com/",
      description: "Clinic updates, health camps & patient community",
    },
    {
      platform: "LinkedIn",
      handle: "Dr. Sakshi Bhati",
      url: "https://linkedin.com/",
      description: "Clinical credentials & physiotherapy publications",
    },
    {
      platform: "WhatsApp",
      handle: "+91 98765 43210",
      url: "https://wa.me/919876543210",
      description: "Quick appointment queries & report sharing",
    },
  ] as SocialLink[],
};
