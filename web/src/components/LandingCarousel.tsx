"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const CARDS = [
  {
    id: 0,
    eyebrow: "ESCROW",
    title: "0.005 ETH",
    subtitle: "Sepolia Match Pool",
    detail: "Pre-game stakes locked on-chain. Top 3 winners split 60% / 30% / 10%.",
    accent: "from-[#C94A63] to-[#F4A94B]",
  },
  {
    id: 1,
    eyebrow: "GAMEPLAY",
    title: "ZERO POPUPS",
    subtitle: "Real-Time Engine",
    detail: "1-minute turn clock, even house building, mortgages, and live player trades.",
    accent: "from-[#6F58C9] to-[#C94A63]",
  },
  {
    id: 2,
    eyebrow: "SUDDEN DEATH",
    title: "RENT TAX",
    subtitle: "60-Min Escalation",
    detail: "At 60 minutes, Start salary ends and Rent Tax climbs 50% → 99%.",
    accent: "from-[#F4A94B] to-[#C94A63]",
  },
];

export function LandingCarousel() {
  const [active, setActive] = useState(1);

  const prev = () => setActive((i) => (i - 1 + CARDS.length) % CARDS.length);
  const next = () => setActive((i) => (i + 1) % CARDS.length);

  // Order slots: left, center (active), right
  const leftIdx = (active - 1 + CARDS.length) % CARDS.length;
  const rightIdx = (active + 1) % CARDS.length;
  const ordered = [
    { card: CARDS[leftIdx], pos: "side" as const },
    { card: CARDS[active], pos: "center" as const },
    { card: CARDS[rightIdx], pos: "side" as const },
  ];

  return (
    <div className="mx-auto max-w-5xl px-6">
      {/* 3-Card Perspective Row */}
      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-3 md:gap-8">
        {ordered.map(({ card, pos }) => {
          const isCenter = pos === "center";
          return (
            <div
              key={card.id}
              onClick={() => setActive(card.id)}
              className={`group relative cursor-pointer overflow-hidden rounded-2xl border transition-all duration-300 ${
                isCenter
                  ? "z-10 scale-100 border-[#6F58C9]/70 bg-gradient-to-b from-[#2E224C] via-[#211738] to-[#181122] p-8 shadow-[0_25px_70px_rgba(79,57,150,0.45)] md:scale-110"
                  : "border-[#4F3996]/40 bg-gradient-to-b from-[#251B3D] to-[#181122] p-6 opacity-80 hover:opacity-100"
              }`}
            >
              {/* Metallic Corner Accents */}
              <span className="absolute left-2 top-2 h-2.5 w-2.5 rotate-45 border-l-2 border-t-2 border-[#F4A94B]/70" />
              <span className="absolute right-2 top-2 h-2.5 w-2.5 rotate-45 border-r-2 border-t-2 border-[#F4A94B]/70" />
              <span className="absolute bottom-2 left-2 h-2.5 w-2.5 rotate-45 border-b-2 border-l-2 border-[#F4A94B]/70" />
              <span className="absolute bottom-2 right-2 h-2.5 w-2.5 rotate-45 border-b-2 border-r-2 border-[#F4A94B]/70" />

              {/* Subtle Honeycomb / Facet Backdrop */}
              <div className="flex flex-col items-center text-center">
                {/* Faceted Hex Gem Emblem */}
                <div
                  className={`flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br ${card.accent} p-[2px] shadow-lg`}
                >
                  <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-[#1D1430]">
                    <div
                      className={`h-9 w-9 rotate-45 rounded-md bg-gradient-to-br ${card.accent} shadow-inner`}
                    />
                  </div>
                </div>

                <span className="mt-6 text-[10px] font-semibold tracking-[0.28em] text-[#D65A70]">
                  {card.eyebrow}
                </span>
                <h3
                  className="mt-2 text-2xl font-bold tracking-wider text-white"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {card.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#FFD57A]">
                  {card.subtitle}
                </p>
                <p className="mt-4 text-xs leading-relaxed text-[#A99FB8]">
                  {card.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Carousel Controls & Progress Indicator */}
      <div className="mt-14 flex items-center justify-between">
        <button
          type="button"
          onClick={prev}
          className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-[#A99FB8] transition hover:text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded bg-[#C94A63]/20 text-[#D65A70] ring-1 ring-[#C94A63]/40 transition hover:bg-[#C94A63] hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </span>
          PREVIOUS
        </button>

        <div className="flex items-center gap-2.5">
          {CARDS.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-label={`Select card ${c.id + 1}`}
              onClick={() => setActive(c.id)}
              className={`h-1 rounded-full transition-all ${
                active === c.id
                  ? "w-8 bg-[#D65A70]"
                  : "w-6 bg-[#3A264E] hover:bg-[#6F58C9]"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={next}
          className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-[#A99FB8] transition hover:text-white"
        >
          NEXT
          <span className="flex h-9 w-9 items-center justify-center rounded bg-[#C94A63]/20 text-[#D65A70] ring-1 ring-[#C94A63]/40 transition hover:bg-[#C94A63] hover:text-white">
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>
      </div>
    </div>
  );
}
