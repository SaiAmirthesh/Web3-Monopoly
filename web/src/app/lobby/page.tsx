"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, RefreshCw, Users, Lock, Globe, ArrowRight } from "lucide-react";
import { useWallet } from "@/lib/wallet-context";

interface LobbyRoom {
  id: string;
  roomCode: string;
  matchId: string;
  hostWallet: string;
  maxPlayers: number;
  visibility: string;
  status: string;
  playerCount: number;
  stakedCount: number;
  createdAt: string;
}

export default function LobbyPage() {
  const router = useRouter();
  const { user, connectAndSignIn } = useWallet();

  const [rooms, setRooms] = useState<LobbyRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [visibility, setVisibility] = useState<"PUBLIC" | "PRIVATE">("PUBLIC");
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/rooms", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setRooms(data.rooms ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/rooms", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { rooms: [] }))
      .then((data) => {
        if (active) setRooms(data.rooms ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateRoom(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!user) {
      await connectAndSignIn();
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maxPlayers, visibility }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create room");
      router.push(data.invitePath);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create room");
    } finally {
      setCreating(false);
    }
  }

  function handleJoinByCode(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (cleaned) {
      router.push(`/room/${cleaned}`);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Match Lobby</h1>
          <p className="mt-1 text-sm text-slate-400">
            Create a 2–6 player table or join an open Sepolia match (0.005 ETH
            stake).
          </p>
        </div>
        <button
          onClick={fetchRooms}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Left Column: Create & Join */}
        <div className="space-y-6">
          <form
            onSubmit={handleCreateRoom}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
          >
            <h2 className="text-lg font-semibold text-white">Create Room</h2>
            <p className="mt-1 text-xs text-slate-400">
              Generates a shareable invite link and unique on-chain match ID.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Max Players (2–6)
                </label>
                <select
                  value={maxPlayers}
                  onChange={(e) => setMaxPlayers(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                >
                  {[2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} Players
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Visibility
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVisibility("PUBLIC")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                      visibility === "PUBLIC"
                        ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-800 bg-slate-950 text-slate-400"
                    }`}
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Public
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibility("PRIVATE")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                      visibility === "PRIVATE"
                        ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-800 bg-slate-950 text-slate-400"
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Private
                  </button>
                </div>
              </div>

              {error && <p className="text-xs text-rose-400">{error}</p>}

              <button
                type="submit"
                disabled={creating}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                {user
                  ? creating
                    ? "Creating..."
                    : "Create Match Room"
                  : "Connect Wallet to Create"}
              </button>
            </div>
          </form>

          <form
            onSubmit={handleJoinByCode}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
          >
            <h2 className="text-lg font-semibold text-white">
              Join by Invite Code
            </h2>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="e.g. A7K9P2"
                maxLength={8}
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm uppercase text-white placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
              >
                Go
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Public Rooms */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
            <h2 className="text-lg font-semibold text-white">
              Public Tables ({rooms.length})
            </h2>

            {loading ? (
              <div className="mt-6 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-20 animate-pulse rounded-xl bg-slate-800/60"
                  />
                ))}
              </div>
            ) : rooms.length === 0 ? (
              <div className="mt-8 rounded-xl border border-dashed border-slate-800 p-10 text-center">
                <p className="text-sm text-slate-400">
                  No public rooms right now. Create one to start a match!
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {rooms.map((room) => (
                  <div
                    key={room.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4 transition hover:border-slate-700"
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-base font-bold text-white">
                          #{room.roomCode}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            room.status === "WAITING"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {room.status}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-xs text-slate-400">
                        Host: {room.hostWallet.slice(0, 6)}...
                        {room.hostWallet.slice(-4)}
                      </p>
                    </div>

                    <div className="flex items-center gap-5">
                      <div className="text-right text-xs">
                        <div className="flex items-center gap-1.5 font-medium text-slate-200">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {room.playerCount} / {room.maxPlayers}
                        </div>
                        <div className="mt-0.5 text-slate-400">
                          {room.stakedCount} staked
                        </div>
                      </div>

                      <Link
                        href={`/room/${room.roomCode}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 hover:text-slate-950"
                      >
                        Open
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
