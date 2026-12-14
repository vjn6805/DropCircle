import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll behaviour for the story sections. All triggers are created inside
 * gsap.matchMedia so they are reverted on breakpoint changes and on unmount,
 * and so reduced-motion users get a still page.
 */
export function initScrollStory(root: HTMLElement) {
  const mm = gsap.matchMedia();

  mm.add(
    {
      desktop: "(min-width: 1024px)",
      motion: "(prefers-reduced-motion: no-preference)",
    },
    (context) => {
      const conditions = context.conditions as { desktop: boolean; motion: boolean };
      if (!conditions.motion) return;

      const stage = root.querySelector<HTMLElement>("[data-hero-stage]");
      const laptop = root.querySelector<HTMLElement>('[data-hero-device="laptop"]');
      const phones = gsap.utils.toArray<HTMLElement>(
        '[data-hero-device="phone-a"], [data-hero-device="phone-b"]',
        root,
      );

      // The hero composition settles upward as the page moves on, so the
      // detailed room below can take over without a hard cut.
      if (stage && laptop) {
        const depth = {
          trigger: stage,
          start: "bottom 85%",
          end: "bottom top",
          scrub: 0.6,
        };
        gsap.to(laptop, { yPercent: -5, ease: "none", scrollTrigger: depth });
        gsap.to(phones, { yPercent: 8, ease: "none", scrollTrigger: depth });
      }

      // The room detail grows out of the top edge — the same room, now closer.
      const demo = root.querySelector<HTMLElement>("[data-demo-window]");
      if (demo) {
        gsap.fromTo(
          demo,
          { y: 54, scale: 0.94 },
          {
            y: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: demo,
              start: "top 100%",
              end: "top 56%",
              scrub: true,
            },
          },
        );
      }

      gsap.utils.toArray<HTMLElement>("[data-reveal]", root).forEach((element) => {
        gsap.fromTo(
          element,
          { y: 20, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: { trigger: element, start: "top 88%", once: true },
          },
        );
      });

      const hiw = root.querySelector<HTMLElement>("[data-hiw]");
      if (hiw) {
        const stepElements = Array.from(hiw.querySelectorAll<HTMLElement>("[data-hiw-step]"));
        const panels = Array.from(hiw.querySelectorAll<HTMLElement>("[data-hiw-panel]"));
        const bar = hiw.querySelector<HTMLElement>("[data-hiw-progress]");
        const count = hiw.querySelector<HTMLElement>("[data-hiw-count]");
        let current = -1;

        const activate = (index: number) => {
          if (index === current) return;
          current = index;

          stepElements.forEach((element, i) => {
            element.dataset.active = String(i === index);
          });
          panels.forEach((element, i) => {
            element.dataset.active = String(i === index);
            element.dataset.leaving = String(i === index - 1 || i === index + 1);
          });
          if (count) count.textContent = String(index + 1).padStart(2, "0");
          if (bar) {
            gsap.to(bar, {
              scaleX: (index + 1) / stepElements.length,
              duration: 0.9,
              ease: "power3.out",
              overwrite: true,
            });
          }
        };

        activate(0);

        // The stage drifts a little as the section passes, so the column never
        // looks frozen between two step changes.
        const stage = hiw.querySelector<HTMLElement>("[data-hiw-stage]");
        if (stage && conditions.desktop) {
          gsap.fromTo(
            stage,
            { y: 22 },
            {
              y: -22,
              ease: "none",
              scrollTrigger: {
                trigger: hiw,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            },
          );
        }

        if (conditions.desktop) {
          stepElements.forEach((element, index) => {
            ScrollTrigger.create({
              trigger: element,
              start: "top 62%",
              end: "bottom 46%",
              onEnter: () => activate(index),
              onEnterBack: () => activate(index),
            });
          });
        }
      }

      return () => {
        if (hiw) delete hiw.dataset.step;
      };
    },
  );

  return mm;
}
