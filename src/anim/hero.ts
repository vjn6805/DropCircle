import gsap from "gsap";

/**
 * Page-load choreography for the hero. One timeline tells one story:
 * laptop creates the circle → its QR appears → a phone scans → a second
 * phone joins → the shared file lands in the room.
 */
export function heroIntro(root: HTMLElement) {
  const lines = gsap.utils.toArray<HTMLElement>("[data-hero-line]", root);
  const fades = gsap.utils.toArray<HTMLElement>("[data-hero-fade]", root);
  const laptop = root.querySelector<HTMLElement>('[data-hero-device="laptop"]');
  const qr = root.querySelector<HTMLElement>("[data-hero-qr]");
  const phoneA = root.querySelector<HTMLElement>('[data-hero-device="phone-a"]');
  const phoneB = root.querySelector<HTMLElement>('[data-hero-device="phone-b"]');
  const draws = gsap.utils.toArray<SVGPathElement>("[data-draw]", root);
  const pulses = gsap.utils.toArray<SVGPathElement>("[data-pulse]", root);
  const scanLine = root.querySelector<HTMLElement>("[data-scan-line]");
  const qrFlash = root.querySelector<HTMLElement>("[data-qr-flash]");
  const scanSuccess = root.querySelector<HTMLElement>("[data-scan-success]");
  const joined = root.querySelector<HTMLElement>("[data-hero-joined]");
  const files = gsap.utils.toArray<HTMLElement>(
    "[data-hero-file], [data-hero-file-phone]",
    root,
  );

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) {
    gsap.set(lines, { yPercent: 0 });
    gsap.set(fades, { autoAlpha: 1, y: 0 });
    gsap.set(draws, { strokeDashoffset: 0 });
    gsap.set([qr, laptop, phoneA, phoneB, scanSuccess, joined, ...files], {
      autoAlpha: 1,
      clearProps: "transform",
    });
    gsap.set(pulses, { autoAlpha: 0.85 });
    return;
  }

  // Normalise the CSS start states into GSAP's channels before tweening.
  gsap.set(lines, { y: 0, yPercent: 112 });
  gsap.set(fades, { y: 14 });
  gsap.set(laptop, { autoAlpha: 0, y: 30 });
  gsap.set(qr, { autoAlpha: 0, scale: 0.94 });
  gsap.set([phoneA, phoneB], { autoAlpha: 0, y: 26, scale: 0.97 });
  gsap.set(draws, { strokeDashoffset: 1 });
  gsap.set([scanSuccess, joined, ...files], { autoAlpha: 0, y: 6 });
  gsap.set(pulses, { autoAlpha: 0 });

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  tl.to(lines, { yPercent: 0, duration: 1.05, stagger: 0.09, ease: "power4.out" }, 0.1)
    .to(fades, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.07 }, 0.45)
    // 1 — the laptop, with the circle already open
    .to(laptop, { autoAlpha: 1, y: 0, duration: 0.85, ease: "power2.out" }, 0.4)
    // 2 — the invitation appears inside the room
    .to(qr, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "power2.out" }, 0.95)
    // 3 — the code travels to the scanning phone
    .to(draws, { strokeDashoffset: 0, duration: 0.6, stagger: 0.55 }, 1.15)
    .to(phoneA, { autoAlpha: 1, y: 0, scale: 1, duration: 0.65, ease: "power2.out" }, 1.25);

  // The invitation answers the camera: a quiet lime outline while it is read.
  if (qrFlash) {
    tl.to(qrFlash, { opacity: 1, duration: 0.3 }, 1.5)
      .to(qrFlash, { opacity: 0.3, duration: 1.2, ease: "sine.inOut" }, 1.8)
      .to(qrFlash, { opacity: 0, duration: 0.3 }, 2.9);
  }

  if (scanLine) {
    tl.set(scanLine, { autoAlpha: 1 }, 1.55)
      .fromTo(
        scanLine,
        { top: "2%" },
        { top: "94%", duration: 0.72, ease: "sine.inOut", yoyo: true, repeat: 1 },
        1.55,
      )
      .to(scanLine, { autoAlpha: 0, duration: 0.2 }, 2.95);
  }

  tl.to(scanSuccess, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" }, 2.85)
    // 4 — the second phone joins the same room
    .to(phoneB, { autoAlpha: 1, y: 0, scale: 1, duration: 0.65, ease: "power2.out" }, 3.0)
    .to(joined, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" }, 3.25)
    // 5 — shared content appears for everyone
    .to(files, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.14, ease: "power2.out" }, 3.5)
    .to(pulses, { autoAlpha: 0.85, duration: 0.4 }, 3.7);

  // Quiet, steady movement along the connection paths once the story settles.
  pulses.forEach((pulse, index) => {
    gsap.fromTo(
      pulse,
      { strokeDashoffset: 0 },
      {
        strokeDashoffset: -1,
        duration: 3.2,
        repeat: -1,
        ease: "none",
        delay: 3.9 + index * 0.9,
      },
    );
  });
}
