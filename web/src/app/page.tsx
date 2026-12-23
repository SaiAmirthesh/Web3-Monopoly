import Link from "next/link";
import { ArrowRight, Coins, Flame, ShieldCheck, Timer } from "lucide-react";

export default function HomePage() {
  const highlights = [
    {
      icon: Coins,
      title: "0.005 ETH Sepolia Stakes",
      desc: "All 2–6 players stake once before the match starts. Top 3 split the pool 60% / 30% / 10%.",
    },
    {
      icon: ShieldCheck,
      title: "Zero-Popup Gameplay",
      desc: "Play turns, buy properties, build houses, and trade in real time with zero MetaMask popups mid-match.",
    },
    {
      icon: Timer,
      title: "1-Minute Turn Clock",
      desc: "Fast-paced 60-second turns keep lobbies moving with automatic timeout handling.",
    },
    {
      icon: Flame,
      title: "60-Min Sudden Death Tax",
      desc: "At 60 minutes, Start salary ends and escalating Rent Tax (50% → 99%) forces a decisive finish.",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <section className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/30 p-8 sm:p-12">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            Ethereum Sepolia Testnet
          </span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            High-Speed Property Trading,{" "}
            <span className="text-emerald-400">On-Chain Stakes.</span>
          </h1>
          <p className="mt-4 text-lg text-slate-300">
            Create or join 2–6 player Monopoly lobbies with a{" "}
            <strong className="text-white">0.005 ETH</strong> entry stake,
            compete with custom NFT piece sprites, and claim verified{" "}
            <strong className="text-white">60% / 30% / 10%</strong> prize
            payouts.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/lobby"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Enter Match Lobby
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
            >
              Browse Sprite Market
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {highlights.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-6"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-semibold text-white">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              {desc}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
