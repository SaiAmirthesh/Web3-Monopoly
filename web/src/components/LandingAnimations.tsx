"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function LandingAnimations() {
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Multi-layer vertical parallax on Hero & atmospheric elements
      gsap.utils.toArray<HTMLElement>("[data-parallax-y]").forEach((el) => {
        const yPercent = Number(el.dataset.parallaxY || "20");
        gsap.to(el, {
          yPercent,
          ease: "none",
          scrollTrigger: {
            trigger: el.closest("section") || el,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      // Editorial section reveal animations
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 42,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            once: true,
          },
        });
      });
    });

    return () => ctx.revert();
  }, []);

  return null;
}
