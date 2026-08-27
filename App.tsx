import React from 'react';
import { FarmProvider } from './context/FarmContext';
import { Navbar } from './components/Navbar';
import { MobileNav } from './components/MobileNav';
import { NoticeTicker } from './components/NoticeTicker';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { ProductsCatalog } from './components/ProductsCatalog';
import { ServicesSection } from './components/ServicesSection';
import { GallerySection } from './components/GallerySection';
import { FarmingTipsSection } from './components/FarmingTipsSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { LocationSection } from './components/LocationSection';
import { Footer } from './components/Footer';
import { OrderCalculatorModal } from './components/OrderCalculatorModal';
import { AdminModal } from './components/Admin/AdminModal';
import { AiAdvisorModal } from './components/AiAdvisor/AiAdvisorModal';
import { FloatingAiButton } from './components/AiAdvisor/FloatingAiButton';

export default function App() {
  return (
    <FarmProvider>
      <div className="min-h-screen bg-stone-50 text-stone-800 dark:bg-stone-950 dark:text-stone-100 flex flex-col font-sans transition-colors duration-200">
        {/* Sticky Notice Announcement Ticker */}
        <NoticeTicker />

        {/* Header & Sticky Nav */}
        <Navbar />

        {/* Main Content Sections */}
        <main className="flex-1">
          {/* Hero Section */}
          <Hero />

          {/* About Durga Farm (परिचय) */}
          <AboutSection />

          {/* Products & Real-time Catalog (लोकप्रिय उत्पादनहरु) */}
          <ProductsCatalog />

          {/* Agricultural & Farm Services (हाइलाइट सेवाहरु) */}
          <ServicesSection />

          {/* Photo & Video Gallery */}
          <GallerySection />

          {/* Farmers Tips & Agricultural Guide + AI Advisor Banner */}
          <FarmingTipsSection />

          {/* Customer Reviews & Feedback Submission */}
          <TestimonialsSection />

          {/* Interactive Dailekh Map & Contact Form */}
          <LocationSection />
        </main>

        {/* Global Footer */}
        <Footer />

        {/* Fixed Mobile Bottom Action Dock */}
        <MobileNav />

        {/* Floating Interactive AI Agriculture Advisor Button */}
        <FloatingAiButton />

        {/* Interactive Shopping Cart & Order Quote Calculator */}
        <OrderCalculatorModal />

        {/* AI Agriculture & Livestock Advisor Modal */}
        <AiAdvisorModal />

        {/* Full-Featured Admin CMS Control Panel (Nepali localized & Visitor Analytics) */}
        <AdminModal />
      </div>
    </FarmProvider>
  );
}
