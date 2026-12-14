import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Demo } from "./components/Demo";
import { HowItWorks } from "./components/HowItWorks";
import { Capabilities } from "./components/Capabilities";
import { UseCases } from "./components/UseCases";
import { Privacy } from "./components/Privacy";
import { Pricing } from "./components/Pricing";
import { Faq } from "./components/Faq";
import { FinalCta, Footer } from "./components/Ending";
import { heroIntro } from "./anim/hero";
import { initScrollStory } from "./anim/scroll";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;

    const ctx = gsap.context(() => {
      heroIntro(element);
      initScrollStory(element);
    }, element);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => undefined);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={root}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:font-display focus:text-sm focus:text-paper"
      >
        Skip to content
      </a>

      <Nav />

      <main id="main">
        <Hero />
        <Demo />
        <HowItWorks />
        <Capabilities />
        <UseCases />
        <Privacy />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>

      <Footer />
    </div>
  );
}
