import Link from "next/link";
import { Play } from "lucide-react";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { InteractiveDice } from "@/components/InteractiveDice";
import { LandingAnimations } from "@/components/LandingAnimations";
import { Sprite3DViewer } from "@/components/Sprite3DViewer";

export default function HomePage() {
  const pieces = [
    {
      name: "Silver Car",
      rarity: "Standard",
      modelUrl: "/models/monopoly-car.glb",
      description:
        "Brushed-silver coupe built for fast openings and aggressive early property grabs.",
      glow: "from-slate-400/20 to-slate-800/30",
      border: "border-slate-400/35",
      badge: "text-slate-300",
    },
    {
      name: "Silver Ship",
      rarity: "Standard",
      modelUrl: "/models/monopoly-ship.glb",
      description:
        "Standard silver cruiser engineered for steady territory control and rent dominance.",
      glow: "from-slate-400/20 to-slate-800/30",
      border: "border-slate-400/35",
      badge: "text-slate-300",
    },
    {
      name: "Silver Train",
      rarity: "Standard",
      modelUrl: "/models/monopoly-train.glb",
      description:
        "Classic silver locomotive that commands the railroads and keeps momentum rolling.",
      glow: "from-slate-400/20 to-slate-800/30",
      border: "border-slate-400/35",
      badge: "text-slate-300",
    },
    {
      name: "Silver Bus",
      rarity: "Standard",
      modelUrl: "/models/monopoly-bus.glb",
      description:
        "Compact silver metro coach designed for reliable transit and balanced portfolio play.",
      glow: "from-slate-400/20 to-slate-800/30",
      border: "border-slate-400/35",
      badge: "text-slate-300",
    },
    {
      name: "Gold Cruiser",
      rarity: "Rare Gold",
      modelUrl: "/models/monopoly-gold.glb",
      description:
        "Limited 24k gold collector piece minted on Sepolia for top-tier arena champions.",
      glow: "from-amber-400/30 to-yellow-700/20",
      border: "border-amber-400/60",
      badge: "text-amber-300",
    },
  ];

  const arcCharacters = [
    { label: "Akira • Strategist", hair: "#22d3ee", suit: "#e11d48", y: "translate-y-10" },
    { label: "Ren • Rail Baron", hair: "#f43f5e", suit: "#3b82f6", y: "translate-y-5" },
    { label: "Sora • Cyber Broker", hair: "#a855f7", suit: "#06b6d4", y: "translate-y-2" },
    { label: "Kaito • High Roller", hair: "#fbbf24", suit: "#be123c", y: "translate-y-0" },
    { label: "Mina • Escrow Ace", hair: "#38bdf8", suit: "#9333ea", y: "translate-y-0" },
    { label: "Haru • Metro King", hair: "#fb7185", suit: "#0ea5e9", y: "translate-y-2" },
    { label: "Yuki • Auction Pro", hair: "#c084fc", suit: "#f43f5e", y: "translate-y-5" },
    { label: "Taro • Vault Guard", hair: "#34d399", suit: "#1d4ed8", y: "translate-y-10" },
  ];

  return (
    <SmoothScrollProvider>
      <LandingAnimations />

      <div
        id="monopoly-landing"
        className="relative z-10 overflow-x-hidden bg-[#07070B] text-white"
      >
        {/* ============================================================
            SECTION 1 — SPIDER-VERSE COMIC SPLIT-PANEL HERO
           ============================================================ */}
        <section className="relative min-h-screen w-full overflow-hidden bg-[#07070B]">
          {/* Multi-panel comic split background */}
          <div className="pointer-events-none absolute inset-0 grid grid-cols-12">
            {/* Left Crimson/Cyan Panel */}
            <div className="relative col-span-4 overflow-hidden">
              <img
                src="/images/hero-monopoly-pop.jpg"
                alt=""
                data-parallax-y="14"
                className="h-full w-full scale-110 object-cover object-left brightness-90 contrast-125"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/25 via-transparent to-black/85" />
            </div>

            {/* Center Deep Ink-Black Panel */}
            <div className="relative col-span-4 bg-[#07070B]/95">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.18),transparent_65%)]" />
            </div>

            {/* Right Magenta/Crimson Panel */}
            <div className="relative col-span-4 overflow-hidden">
              <img
                src="/images/arena-monopoly-pop.jpg"
                alt=""
                data-parallax-y="18"
                className="h-full w-full scale-110 object-cover object-right brightness-90 contrast-125"
              />
              <div className="absolute inset-0 bg-gradient-to-l from-fuchsia-600/30 via-transparent to-black/85" />
            </div>
          </div>

          {/* Center Hero Title & CTA */}
          <div className="relative z-30 mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 pt-16 text-center">
          
            <h1 className="mt-5 text-5xl font-black tracking-tight text-white drop-shadow-[0_6px_30px_rgba(225,29,72,0.55)] sm:text-7xl">
              MONOPOLY
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
              Enter a high-voltage property trading arena where every match is
              backed on-chain. Zero mid-game popups, 60-second turns, and
              60% / 30% / 10% prize splits.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/lobby"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-xs font-extrabold uppercase tracking-wider text-black shadow-[0_0_30px_rgba(255,255,255,0.35)] transition hover:scale-105 hover:bg-cyan-300"
              >
                <Play className="h-3.5 w-3.5 fill-black" />
                Enter Arena
              </Link>
              <Link
                href="/marketplace"
                className="inline-flex items-center rounded-full border border-white/25 bg-black/50 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md transition hover:border-rose-400 hover:bg-rose-500/20"
              >
                Sprite Market
              </Link>
            </div>
          </div>

          {/* Torn Comic Paper Bottom Transition */}
          <svg
            viewBox="0 0 1440 90"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 z-30 h-14 w-full sm:h-20"
            aria-hidden="true"
          >
            <path
              d="M0,45 L60,25 L120,52 L195,18 L270,48 L350,22 L430,58 L520,28 L610,50 L700,14 L790,54 L880,24 L970,48 L1060,18 L1150,56 L1240,22 L1340,46 L1440,20 L1440,90 L0,90 Z"
              fill="#07070B"
            />
            <path
              d="M0,45 L60,25 L120,52 L195,18 L270,48 L350,22 L430,58 L520,28 L610,50 L700,14 L790,54 L880,24 L970,48 L1060,18 L1150,56 L1240,22 L1340,46 L1440,20"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4"
              opacity="0.9"
            />
          </svg>
        </section>

        {/* ============================================================
            SECTION 2 — "THE ARENA" (RICH SPIDER-VERSE COMIC HUD)
           ============================================================ */}
        <section
          id="arena"
          className="relative min-h-[86vh] overflow-hidden py-28"
        >
          <img
            src="/images/arena-monopoly-pop.jpg"
            alt="Monopoly Arena Neon Table"
            data-parallax-y="12"
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-50 brightness-75 contrast-125"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07070B] via-black/55 to-[#07070B]" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_45%,rgba(6,182,212,0.28),transparent_55%),radial-gradient(circle_at_80%_55%,rgba(225,29,72,0.28),transparent_55%)]" />
          {/* Subtle comic halftone dot pattern */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,0.25)_1px,transparent_1px)] [background-size:16px_16px]"
          />

          <div
            data-reveal
            className="relative z-30 mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-12"
          >
            {/* Left: Narrative & Core Rules */}
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/15 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-rose-300 backdrop-blur-sm">
                Ethereum Sepolia • Zero-Popup Engine
              </span>

              <h2 className="mt-4 text-5xl font-black tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] sm:text-6xl">
                The Arena
              </h2>

              <p className="mt-5 text-sm leading-relaxed text-white/85 sm:text-base">
                Two to six players lock{" "}
                <span className="font-bold text-cyan-300">0.005 ETH</span> into
                the Sepolia MatchEscrow vault before the first roll. Inside the
                arena, every move runs live over Socket.IO—buy districts, trigger
                instant in-game currency auctions, build even houses, and
                outlast rivals when the{" "}
                <span className="font-bold text-rose-400">
                  60-minute Rent Tax escalation (50% → 99%)
                </span>{" "}
                begins.
              </p>

              <div className="mt-7 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-cyan-400/30 bg-black/60 p-3.5 backdrop-blur-md">
                  <div className="text-lg font-black text-cyan-300">
                    0.005 ETH
                  </div>
                  <div className="mt-0.5 text-[11px] text-white/70">
                    Fixed Entry Stake
                  </div>
                </div>
                <div className="rounded-xl border border-rose-400/30 bg-black/60 p-3.5 backdrop-blur-md">
                  <div className="text-lg font-black text-rose-400">60s</div>
                  <div className="mt-0.5 text-[11px] text-white/70">
                    Turn Countdown
                  </div>
                </div>
                <div className="rounded-xl border border-amber-400/30 bg-black/60 p-3.5 backdrop-blur-md">
                  <div className="text-lg font-black text-amber-300">
                    60/30/10
                  </div>
                  <div className="mt-0.5 text-[11px] text-white/70">
                    Top-3 Prize Split
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Comic-Framed Live Arena HUD Preview */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl border border-white/20 bg-black/75 p-6 shadow-[0_25px_70px_rgba(6,182,212,0.22)] backdrop-blur-xl">
                {/* HUD Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
                    <span className="font-mono text-xs font-bold tracking-wider text-white">
                      ARENA TABLE • 6 PLAYERS
                    </span>
                  </div>
                  <span className="rounded-full bg-cyan-500/20 px-3 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                    POOL: 0.030 ETH
                  </span>
                </div>

                {/* Mini Deed Cards Row */}
                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-cyan-400/40 bg-gradient-to-b from-cyan-950/60 to-black p-3">
                    <div className="h-2 w-full rounded bg-cyan-400" />
                    <div className="mt-2 text-xs font-extrabold text-white">
                      Boardwalk
                    </div>
                    <div className="mt-1 text-[10px] text-white/65">
                      4 Houses • $1,700 Rent
                    </div>
                  </div>
                  <div className="rounded-xl border border-rose-400/40 bg-gradient-to-b from-rose-950/60 to-black p-3">
                    <div className="h-2 w-full rounded bg-rose-500" />
                    <div className="mt-2 text-xs font-extrabold text-white">
                      Park Place
                    </div>
                    <div className="mt-1 text-[10px] text-white/65">
                      Monopolized • 2x Rent
                    </div>
                  </div>
                  <div className="rounded-xl border border-amber-400/40 bg-gradient-to-b from-amber-950/50 to-black p-3">
                    <div className="h-2 w-full rounded bg-amber-400" />
                    <div className="mt-2 text-xs font-extrabold text-white">
                      Short Line
                    </div>
                    <div className="mt-1 text-[10px] text-white/65">
                      Railroad • $200 Rent
                    </div>
                  </div>
                </div>

                {/* Turn Timer & Sudden Death Tax Escalation */}
                <div className="mt-5 space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div>
                    <div className="flex justify-between text-[11px] font-semibold">
                      <span className="text-white/80">Turn Clock</span>
                      <span className="font-mono text-cyan-300">42s / 60s</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-[70%] rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-semibold">
                      <span className="text-white/80">
                        60m Sudden Death Tax
                      </span>
                      <span className="font-mono text-rose-400">
                        50% → 60% → 75% → 90% → 99%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            INTERACTIVE 3D DICE (Static between #arena and #pieces)
           ============================================================ */}
        <InteractiveDice />

        {/* ============================================================
            SECTION 3 — "THE PIECES" (SPIDER-VERSE "THE CAST" LINEUP)
           ============================================================ */}
        <section
          id="pieces"
          className="relative overflow-hidden bg-[#07070B] py-24"
        >
          {/* Neon Perspective Grid Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]"
          />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(217,70,239,0.22),transparent_60%)]" />

          <div data-reveal className="relative z-30 mx-auto max-w-6xl px-6">
            <div className="text-center">
              <h2 className="text-5xl font-black tracking-tight text-white sm:text-6xl">
                The Pieces
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-white/75 sm:text-sm">
                Every player starts with a classic{" "}
                <span className="font-semibold text-slate-200">
                  Brushed Silver
                </span>{" "}
                miniature vehicle—Car, Ship, Train, or Bus—while{" "}
                <span className="font-semibold text-amber-300">
                  Rare Gold Editions
                </span>{" "}
                can be collected and traded on-chain.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {pieces.map((p) => (
                <div
                  key={p.name}
                  className={`group relative flex flex-col items-center rounded-2xl border ${p.border} bg-gradient-to-b ${p.glow} p-5 text-center backdrop-blur-md transition duration-300 hover:-translate-y-1.5`}
                >
                  <span
                    className={`text-[10px] font-bold uppercase tracking-widest ${p.badge}`}
                  >
                    {p.rarity}
                  </span>
                  <div className="my-3 flex h-20 w-20 items-center justify-center rounded-xl bg-black/55 shadow-inner ring-1 ring-white/15">
                    <Sprite3DViewer modelUrl={p.modelUrl} size={72} />
                  </div>
                  <div className="text-sm font-extrabold tracking-wide text-white">
                    {p.name}
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-white/70">
                    {p.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 4 — 5-PANEL BENTO COMIC GALLERY
           ============================================================ */}
        <section className="relative bg-[#07070B] py-20">
          <div data-reveal className="mx-auto max-w-5xl px-6">
            <div className="rounded-3xl border border-white/20 bg-white/5 p-3 shadow-[0_25px_80px_rgba(6,182,212,0.18)] backdrop-blur-md">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                {/* Panel 1 */}
                <div className="relative h-52 overflow-hidden rounded-2xl border border-white/10 md:col-span-4">
                  <img
                    src="/images/hero-monopoly-pop.jpg"
                    alt="Sepolia Match Escrow"
                    className="h-full w-full object-cover brightness-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-4 flex flex-col justify-end">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                      Smart Escrow
                    </span>
                    <span className="text-sm font-bold text-white">
                      0.005 ETH Entry Pool
                    </span>
                  </div>
                </div>

                {/* Panel 2 */}
                <div className="relative h-52 overflow-hidden rounded-2xl border border-white/10 md:col-span-4">
                  <img
                    src="/images/arena-monopoly-pop.jpg"
                    alt="60-Second Turn Clock"
                    className="h-full w-full object-cover object-center brightness-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-4 flex flex-col justify-end">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-rose-400">
                      Fast Pacing
                    </span>
                    <span className="text-sm font-bold text-white">
                      60s Turn Timers
                    </span>
                  </div>
                </div>

                {/* Panel 3 */}
                <div className="relative h-52 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-fuchsia-700/60 via-purple-900/80 to-black p-5 md:col-span-4 flex flex-col justify-between">
                  <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-300">
                    Sudden Death
                  </span>
                  <div>
                    <div className="text-2xl font-black text-white">
                      50% → 99%
                    </div>
                    <p className="mt-1 text-xs text-white/75">
                      Escalating Rent Tax kicks in at 60 minutes.
                    </p>
                  </div>
                </div>

                {/* Panel 4 (Wide) */}
                <div className="relative h-56 overflow-hidden rounded-2xl border border-white/10 md:col-span-7">
                  <img
                    src="/images/arena-monopoly-pop.jpg"
                    alt="Zero Popup Gameplay"
                    className="h-full w-full object-cover object-bottom brightness-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent p-5 flex flex-col justify-end">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-fuchsia-300">
                      Realtime Engine
                    </span>
                    <span className="text-lg font-extrabold text-white">
                      Zero-Popup Buying, Building & Live Auctions
                    </span>
                  </div>
                </div>

                {/* Panel 5 */}
                <div className="relative h-56 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-cyan-600/40 via-slate-900 to-rose-700/40 p-5 md:col-span-5 flex flex-col justify-between">
                  <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                    EIP-712 Payouts
                  </span>
                  <div>
                    <div className="text-2xl font-black text-white">
                      60% / 30% / 10%
                    </div>
                    <p className="mt-1 text-xs text-white/75">
                      Verified top-3 prize distribution on Ethereum Sepolia.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 5 — "KNOW YOUR PIECE" RADIAL ARC SELECTOR
           ============================================================ */}
        <section className="relative overflow-hidden bg-[#07070B] py-28">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:42px_42px]"
          />

          <div data-reveal className="relative z-30 mx-auto max-w-5xl px-6 text-center">
            {/* Radial Arc of Stylized Anime Character Avatars */}
            <div className="mx-auto mb-10 flex max-w-3xl items-end justify-center gap-2.5 sm:gap-4">
              {arcCharacters.map((c) => (
                <div
                  key={c.label}
                  title={c.label}
                  className={`${c.y} group relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-white/25 bg-[#12101E] shadow-[0_8px_24px_rgba(0,0,0,0.65)] transition hover:scale-110 sm:h-14 sm:w-14`}
                >
                  <svg
                    viewBox="0 0 64 64"
                    className="h-full w-full"
                    aria-label={c.label}
                  >
                    <defs>
                      <linearGradient
                        id={`bg-${c.label}`}
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor={c.suit} stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#09090f" />
                      </linearGradient>
                    </defs>
                    <rect width="64" height="64" fill={`url(#bg-${c.label})`} />
                    {/* Anime jacket shoulders */}
                    <path
                      d="M10,64 Q16,44 32,44 Q48,44 54,64 Z"
                      fill={c.suit}
                    />
                    {/* Face */}
                    <circle cx="32" cy="29" r="11" fill="#fde6d8" />
                    {/* Stylized spiky anime hair */}
                    <path
                      d="M18,28 Q20,12 32,12 Q44,12 46,28 L42,22 L36,26 L32,18 L27,26 L22,22 Z"
                      fill={c.hair}
                    />
                    {/* Eyes */}
                    <rect x="26" y="28" width="4" height="3" rx="1" fill="#111827" />
                    <rect x="34" y="28" width="4" height="3" rx="1" fill="#111827" />
                  </svg>
                </div>
              ))}
            </div>

            <h2 className="mt-10 text-4xl font-black tracking-tight text-white sm:text-5xl">
              Know Your Character
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-white/75 sm:text-sm">
              Pick your anime rival avatar and pair it with a standard brushed
              silver vehicle—or hunt down rare gold editions on the fixed-price
              Sepolia marketplace.
            </p>

            <Link
              href="/marketplace"
              className="mt-7 inline-flex items-center justify-center rounded-full bg-white px-8 py-2.5 text-xs font-extrabold uppercase tracking-wider text-black shadow-lg transition hover:scale-105 hover:bg-rose-400 hover:text-white"
            >
              Choose
            </Link>
          </div>
        </section>

        {/* ============================================================
            SECTION 6 — FOOTER
           ============================================================ */}
        <footer className="relative z-30 border-t border-white/10 bg-black py-14 text-xs text-white/70">
          <div className="mx-auto grid max-w-5xl gap-10 px-6 sm:grid-cols-3">
            <div>
              <h3 className="text-sm font-bold text-white">Game</h3>
              <ul className="mt-3 space-y-2">
                <li>
                  <Link href="/lobby" className="hover:text-white">
                    Match Lobby
                  </Link>
                </li>
                <li>
                  <Link href="/marketplace" className="hover:text-white">
                    Sprite Marketplace
                  </Link>
                </li>
                <li>
                  <Link href="/#arena" className="hover:text-white">
                    Arena Rules
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white">Network</h3>
              <ul className="mt-3 space-y-2">
                <li>Ethereum Sepolia</li>
                <li>Neon PostgreSQL</li>
                <li>Socket.IO Realtime</li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white">Community</h3>
              <ul className="mt-3 space-y-2">
                <li>Discord</li>
                <li>X / Twitter</li>
                <li>GitHub</li>
              </ul>
            </div>
          </div>

          <div className="mx-auto mt-10 flex max-w-5xl flex-wrap items-center justify-between gap-4 border-t border-white/10 px-6 pt-6 text-[11px] text-white/50">
            <span>Copyright © 2026 Monopoly. All Rights Reserved.</span>
            <div className="flex gap-6">
              <span>Sepolia Testnet</span>
              <span>ERC-721 Sprites</span>
            </div>
          </div>
        </footer>
      </div>
    </SmoothScrollProvider>
  );
}
