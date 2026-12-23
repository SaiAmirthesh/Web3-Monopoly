"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ethers } from "ethers";
import {
  Check,
  Coins,
  Copy,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useWallet } from "@/lib/wallet-context";
import {
  CONTRACT_ADDRESSES,
  ENTRY_FEE_ETH,
  MATCH_ESCROW_ABI,
  STARTER_SPRITES,
} from "@/lib/contracts";

interface RoomDetail {
  id: string;
  roomCode: string;
  matchId: string;
  hostWallet: string;
  maxPlayers: number;
  visibility: string;
  status: string;
}

interface RoomPlayer {
  walletAddress: string;
  spriteId: number;
  stakeTxHash: string | null;
  isStaked: boolean;
  displayName: string | null;
}

export default function RoomPage() {
  const params = useParams<{ code: string }>();
  const code = (params?.code || "").toUpperCase();
  const { user, connectAndSignIn, switchToSepolia } = useWallet();

  const [room, setRoom] = useState<RoomDetail | null>(null);
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [staking, setStaking] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [txMessage, setTxMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadRoom = useCallback(async () => {
    if (!code) return;
    try {
      const res = await fetch(`/api/rooms/${code}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setRoom(data.room);
        setPlayers(data.players ?? []);
      } else {
        setRoom(null);
      }
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    loadRoom();
  }, [loadRoom]);

  async function copyInviteLink() {
    const url = `${window.location.origin}/room/${code}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function syncStakes(stakeTxHash?: string) {
    setSyncing(true);
    setError(null);
    try {
      const res = await fetch(`/api/rooms/${code}/sync-stakes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(stakeTxHash ? { stakeTxHash } : {}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sync failed");
      setRoom(data.room);
      setPlayers(data.players ?? []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to sync stakes");
    } finally {
      setSyncing(false);
    }
  }

  async function handleStakeOnSepolia() {
    if (!room) return;
    setError(null);
    setTxMessage(null);

    if (!user) {
      await connectAndSignIn();
      return;
    }

    if (!CONTRACT_ADDRESSES.matchEscrow) {
      setError(
        "MatchEscrow contract address is not configured in NEXT_PUBLIC_MATCH_ESCROW_ADDRESS."
      );
      return;
    }

    if (!window.ethereum) {
      setError("MetaMask is required to stake 0.005 ETH.");
      return;
    }

    setStaking(true);
    try {
      await switchToSepolia();
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const escrow = new ethers.Contract(
        CONTRACT_ADDRESSES.matchEscrow,
        MATCH_ESCROW_ABI,
        signer
      );

      const isHost =
        user.walletAddress.toLowerCase() === room.hostWallet.toLowerCase();
      const [, , onChainStatus] = await escrow.getMatchInfo(room.matchId);
      const value = ethers.parseEther(ENTRY_FEE_ETH);

      setTxMessage("Confirm 0.005 ETH transaction in MetaMask...");
      let tx;
      if (Number(onChainStatus) === 0 && isHost) {
        tx = await escrow.createMatch(room.matchId, room.maxPlayers, { value });
      } else {
        tx = await escrow.joinMatch(room.matchId, { value });
      }

      setTxMessage(`Waiting for Sepolia confirmation (${tx.hash.slice(0, 10)}...)`);
      await tx.wait();
      await syncStakes(tx.hash);
      setTxMessage("Stake confirmed on Sepolia!");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Transaction failed");
      setTxMessage(null);
    } finally {
      setStaking(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-48 animate-pulse rounded-2xl bg-slate-900" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-white">Room Not Found</h1>
        <p className="mt-2 text-sm text-slate-400">
          No match room exists with code <span className="font-mono">{code}</span>.
        </p>
      </div>
    );
  }

  const me = players.find(
    (p) => p.walletAddress.toLowerCase() === user?.walletAddress.toLowerCase()
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-mono text-3xl font-bold text-white">
                Room #{room.roomCode}
              </h1>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                {room.status}
              </span>
            </div>
            <p className="mt-2 font-mono text-xs text-slate-400">
              Match ID: {room.matchId}
            </p>
          </div>

          <button
            onClick={copyInviteLink}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied Invite Link
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Invite Link
              </>
            )}
          </button>
        </div>

        {/* Stake Action Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Coins className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">
                Entry Stake: {ENTRY_FEE_ETH} ETH (Sepolia)
              </div>
              <div className="text-xs text-slate-400">
                Prize split: 60% / 30% / 10% • Refundable if cancelled before
                start
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => syncStakes()}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
              Sync Stakes
            </button>

            {me?.isStaked ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                You are Staked
              </span>
            ) : (
              <button
                onClick={handleStakeOnSepolia}
                disabled={staking}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
              >
                {staking ? "Staking..." : `Stake ${ENTRY_FEE_ETH} ETH`}
              </button>
            )}
          </div>
        </div>

        {txMessage && (
          <p className="mt-3 text-xs text-emerald-400">{txMessage}</p>
        )}
        {error && <p className="mt-3 text-xs text-rose-400">{error}</p>}

        {/* Players Roster */}
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
              <Users className="h-4 w-4" />
              Players ({players.length} / {room.maxPlayers})
            </h2>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {players.map((p) => {
              const sprite =
                STARTER_SPRITES.find((s) => s.id === p.spriteId) ??
                STARTER_SPRITES[0];
              const isHost =
                p.walletAddress.toLowerCase() === room.hostWallet.toLowerCase();

              return (
                <div
                  key={p.walletAddress}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={sprite.thumbUrl}
                      alt={sprite.name}
                      className="h-9 w-9 rounded-lg object-cover ring-1 ring-slate-700"
                    />
                    <div>
                      <div className="flex items-center gap-2 font-mono text-sm text-white">
                        {p.walletAddress.slice(0, 6)}...
                        {p.walletAddress.slice(-4)}
                        {isHost && (
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-sans text-slate-300">
                            HOST
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400">{sprite.name}</div>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      p.isStaked
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {p.isStaked ? "Staked" : "Pending"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
