import Link from "next/link";
import { Play } from "lucide-react";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { InteractiveDice } from "@/components/InteractiveDice";
import { LandingAnimations } from "@/components/LandingAnimations";
import { Sprite3DViewer } from "@/components/Sprite3DViewer";

export default function HomePage() {
  const pieces = [
    {
      name: "Cyber Car",
      role: "Speed & Blitz",
      modelUrl: "/models/monopoly-car.glb",
      glow: "from-cyan-500/40 to-blue-600/20",
      border: "border-cyan-400/50",
    },
    {
      name: "Top Hat",
      role: "High Roller",
      modelUrl: "/models/monopoly-tophat.glb",
      glow: "from-rose-500/40 to-fuchsia-600/20",
      border: "border-rose-400/50",
    },
    {
      name: "Vault Dog",
      role: "Escrow Guard",
      modelUrl: "/models/monopoly-dog.glb",
      glow: "from-amber-400/40 to-orange-600/20",
      border: "border-amber-400/50",
    },
    {
      name: "Rocket Ship",
      role: "Sepolia Express",
      modelUrl: "/models/monopoly-rocket.glb",
      glow: "from-fuchsia-500/40 to-purple-600/20",
      border: "border-fuchsia-400/50",
    },
    {
      name: "Grand Hotel",
      role: "Rent Baron",
      modelUrl: "/models/monopoly-estate.glb",
      glow: "from-emerald-400/40 to-teal-600/20",
      border: "border-emerald-400/50",
    },
  ];

  const arcCards = [
    { thumbUrl: "/models/car-iso.png", label: "Cyber Car", color: "from-cyan-500 to-blue-700", y: "translate-y-12" },
    { thumbUrl: "/models/tophat-iso.png", label: "Top Hat", color: "from-rose-500 to-pink-700", y: "translate-y-6" },
    { thumbUrl: "/models/dog-iso.png", label: "Vault Dog", color: "from-amber-400 to-orange-600", y: "translate-y-2" },
    { thumbUrl: "/models/rocket-iso.png", label: "Rocket", color: "from-fuchsia-500 to-purple-700", y: "translate-y-0" },
    { thumbUrl: "/models/coin-iso.png", label: "Sepolia Coin", color: "from-indigo-500 to-cyan-500", y: "translate-y-0" },
    { thumbUrl: "/models/estate-iso.png", label: "Grand Hotel", color: "from-emerald-400 to-teal-700", y: "translate-y-2" },
    { thumbUrl: "/models/house-iso.png", label: "House", color: "from-yellow-400 to-rose-500", y: "translate-y-6" },
    { thumbUrl: "/models/vault-iso.png", label: "Escrow Vault", color: "from-slate-600 to-rose-600", y: "translate-y-12" },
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
            SECTION 2 — "THE ARENA" (SPIDER-VERSE "THE STORY" STYLE)
           ============================================================ */}
        <section
          id="arena"
          className="relative min-h-[82vh] overflow-hidden py-28"
        >
          <img
            src="/images/arena-monopoly-pop.jpg"
            alt="Monopoly Arena Neon Table"
            data-parallax-y="12"
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-45 brightness-75 contrast-125"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07070B] via-black/45 to-[#07070B]" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(6,182,212,0.22),transparent_55%),radial-gradient(circle_at_75%_50%,rgba(225,29,72,0.25),transparent_55%)]" />

          <div
            data-reveal
            className="relative z-30 mx-auto max-w-4xl px-6 pt-10 text-center"
          >
            <h2 className="text-5xl font-black tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] sm:text-6xl">
              The Arena
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              Two to six players stake{" "}
              <span className="font-bold text-cyan-300">0.005 ETH</span> into
              the Sepolia MatchEscrow vault before the first roll. Inside the
              match, every move runs at lightning speed over Socket.IO—buy
              streets, trigger instant auctions, build even houses, and survive
              the{" "}
              <span className="font-bold text-rose-400">
                60-minute Rent Tax escalation (50% → 99%)
              </span>{" "}
              until the top 3 winners claim{" "}
              <span className="font-bold text-amber-300">60% / 30% / 10%</span>.
            </p>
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
              <p className="mt-3 text-xs uppercase tracking-[0.25em] text-fuchsia-300">
                Starter Tokens & On-Chain ERC-721 Sprites
              </p>
            </div>

            <div className="mt-14 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
              {pieces.map((p) => (
                <div
                  key={p.name}
                  className={`group relative flex flex-col items-center rounded-2xl border ${p.border} bg-gradient-to-b ${p.glow} p-6 text-center backdrop-blur-md transition duration-300 hover:-translate-y-2`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white/70">
                    {p.role}
                  </span>
                  <div className="my-4 flex h-28 w-28 items-center justify-center rounded-2xl bg-black/50 shadow-inner ring-1 ring-white/15">
                    <Sprite3DViewer modelUrl={p.modelUrl} size={112} />
                  </div>
                  <div className="text-sm font-extrabold tracking-wide text-white">
                    {p.name}
                  </div>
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
            {/* Radial Arc of Glowing Piece Tiles */}
            <div className="mx-auto mb-10 flex max-w-3xl items-end justify-center gap-2.5 sm:gap-4">
              {arcCards.map((c) => (
                <div
                  key={c.label}
                  className={`${c.y} flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-white/25 bg-gradient-to-br ${c.color} p-1 shadow-[0_8px_24px_rgba(0,0,0,0.6)] transition hover:scale-110 sm:h-14 sm:w-14`}
                  title={c.label}
                >
                  <img
                    src={c.thumbUrl}
                    alt={c.label}
                    className="h-full w-full rounded-lg object-cover"
                  />
                </div>
              ))}
            </div>

            <h2 className="mt-10 text-4xl font-black tracking-tight text-white sm:text-5xl">
              Know Your Piece
            </h2>
            <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-white/70 sm:text-sm">
              Choose the sprite you love—equip free starter tokens or trade
              ERC-721 pieces on the fixed-price marketplace.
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
