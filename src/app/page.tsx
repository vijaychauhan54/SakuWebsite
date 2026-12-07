"use client";

import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { ServicesSection } from "@/components/ServicesSection";
import { RecoveryProcessSection } from "@/components/RecoveryProcessSection";
import { ReviewsSection } from "@/components/ReviewsSection";
import { BookingSection } from "@/components/BookingSection";
import { ContactSocialSection } from "@/components/ContactSocialSection";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { AiAssistant } from "@/components/AiAssistant";

export default function Home() {
  const [selectedService, setSelectedService] = useState("");
  const [aiOpen, setAiOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection onOpenAiChat={() => setAiOpen(true)} />
        <AboutSection />
        <ServicesSection onSelectServiceForBooking={setSelectedService} />
        <RecoveryProcessSection />
        <ReviewsSection />
        <BookingSection
          selectedService={selectedService}
          onSelectService={setSelectedService}
        />
        <ContactSocialSection />
        <FaqSection />
      </main>
      <Footer />
      <AiAssistant isOpen={aiOpen} onToggle={setAiOpen} />
    </div>
  );
}
