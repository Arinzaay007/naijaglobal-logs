import { Hero } from "@/components/Hero";
import { ShopPreview } from "@/components/ShopPreview";
import { Platforms } from "@/components/Platforms";
import { WhyUs } from "@/components/WhyUs";
import { HowItWorks } from "@/components/HowItWorks";
import { Testimonials } from "@/components/Testimonials";
import { FAQ } from "@/components/FAQ";
import { CTA } from "@/components/CTA";

export default function Home() {
  return (
    <>
      <Hero />
      <ShopPreview />
      <Platforms />
      <WhyUs />
      <HowItWorks />
      <Testimonials />
      <FAQ />
      <CTA />
    </>
  );
}
