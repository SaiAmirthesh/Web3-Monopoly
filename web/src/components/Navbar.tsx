"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dices, Store, Users, Wallet, LogOut } from "lucide-react";
import { useWallet } from "@/lib/wallet-context";
import { STARTER_SPRITES } from "@/lib/contracts";

function shortAddr(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function Navbar() {
  const pathname = usePathname();
  const { user, isLoading, isSigningIn, error, connectAndSignIn, logout } =
    useWallet();

  const sprite =
    STARTER_SPRITES.find((s) => s.id === (user?.equippedSpriteType ?? 0)) ??
    STARTER_SPRITES[0];

  const navLinks = [
    { href: "/lobby", label: "Lobby", icon: Users },
    { href: "/marketplace", label: "Marketplace", icon: Store },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Dices className="h-5 w-5" />
            </span>
            <span>
              Monopoly <span className="text-emerald-400">Arena</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            {navLinks.map(({ href, label, icon: Icon }) => {
              const active = pathname?.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? "bg-slate-800 text-white"
                      : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {error && (
            <span className="hidden max-w-xs truncate text-xs text-rose-400 md:inline">
              {error}
            </span>
          )}

          {isLoading ? (
            <div className="h-9 w-32 animate-pulse rounded-lg bg-slate-800" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-sm">
                <span title={sprite.name}>{sprite.emoji}</span>
                <span className="font-mono text-slate-200">
                  {shortAddr(user.walletAddress)}
                </span>
              </div>
              <button
                onClick={logout}
                title="Disconnect"
                className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-400 transition hover:border-slate-700 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={connectAndSignIn}
              disabled={isSigningIn}
              className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              <Wallet className="h-4 w-4" />
              {isSigningIn ? "Signing in..." : "Connect Wallet"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
