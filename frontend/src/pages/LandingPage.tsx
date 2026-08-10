import Hero from "@/components/landing/Hero";
import Stats from "@/components/landing/Stats";

export default function LandingPage() {
  return (
    <main className="relative overflow-x-hidden bg-[#05020b] text-white">
      <Hero />
      <Stats />
    </main>
  );
}