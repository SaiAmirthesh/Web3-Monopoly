"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wallet, LogOut } from "lucide-react";
import { useWallet } from "@/lib/wallet-context";
import { STARTER_SPRITES } from "@/lib/contracts";

function shortAddr(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { user, isLoading, isSigningIn, error, connectAndSignIn, logout } =
    useWallet();

  const sprite =
    STARTER_SPRITES.find((s) => s.id === (user?.equippedSpriteType ?? 0)) ??
    STARTER_SPRITES[0];

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/#arena", label: "Arena" },
    { href: "/#pieces", label: "Pieces" },
    { href: "/lobby", label: "Lobby" },
    { href: "/marketplace", label: "Market" },
  ];

  return (
    <header
      className={
        isHome
          ? "fixed inset-x-0 top-4 z-50 px-4"
          : "sticky top-0 z-50 px-4 pt-3 pb-2 bg-[#07070B]/80 backdrop-blur-md"
      }
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between rounded-full border border-white/15 bg-black/55 px-5 py-2.5 shadow-[0_10px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <Link
          href="/"
          className="text-sm font-black tracking-[0.2em] text-white transition hover:opacity-90"
        >
          MONOPOLY
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map(({ href, label }) => {
            const active =
              href === "/"
                ? pathname === "/"
                : !href.includes("#") && pathname?.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`text-xs font-medium tracking-wide transition ${
                  active
                    ? "rounded-full bg-white/15 px-3 py-1 text-white"
                    : "text-white/75 hover:text-white"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {error && (
            <span className="hidden max-w-[160px] truncate text-xs text-rose-400 lg:inline">
              {error}
            </span>
          )}

          {isLoading ? (
            <div className="h-8 w-24 animate-pulse rounded-full bg-white/10" />
          ) : user ? (
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs">
                <img
                  src={sprite.thumbUrl}
                  alt={sprite.name}
                  className="h-4 w-4 rounded-full object-cover"
                />
                <span className="font-mono text-white">
                  {shortAddr(user.walletAddress)}
                </span>
              </div>
              <button
                onClick={logout}
                title="Disconnect"
                className="rounded-full border border-white/20 bg-white/10 p-1.5 text-white/80 transition hover:bg-white/20 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={connectAndSignIn}
              disabled={isSigningIn}
              className="flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25 disabled:opacity-50"
            >
              <Wallet className="h-3.5 w-3.5" />
              {isSigningIn ? "Signing..." : "Connect"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
