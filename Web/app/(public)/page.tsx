import { CommunityFaqSection } from "@/components/home/CommunityFaqSection";
import { DynamicCategoriesSection } from "@/components/home/DynamicCategoriesSection";
import { HeroSection } from "@/components/home/HeroSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { ImpactTrackerSection } from "@/components/home/ImpactTrackerSection";
import { RecyclingAwarenessSection } from "@/components/home/RecyclingAwarenessSection";
import { WhyChooseUsSection } from "@/components/home/WhyChooseUsSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <DynamicCategoriesSection />
      <WhyChooseUsSection />
      <HowItWorksSection />
      <RecyclingAwarenessSection />
      <ImpactTrackerSection />
      <CommunityFaqSection />
    </>
  );
}
