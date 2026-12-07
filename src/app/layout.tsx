import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CLINIC_INFO } from "@/data/clinic";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${CLINIC_INFO.clinicName} | ${CLINIC_INFO.doctorName}`,
  description: `${CLINIC_INFO.tagline}. Book physiotherapy sessions, explore treatments, read Google reviews, or chat with Dr. Sakshi Bhati's smart AI assistant.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF9F6] text-slate-900">
        {children}
      </body>
    </html>
  );
}
