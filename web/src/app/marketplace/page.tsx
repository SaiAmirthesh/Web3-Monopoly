"use client";

import { useCallback, useEffect, useState } from "react";
import { ethers } from "ethers";
import { Check, RefreshCw, ShoppingBag, Tag } from "lucide-react";
import { useWallet } from "@/lib/wallet-context";
import {
  CONTRACT_ADDRESSES,
  SPRITE_MARKETPLACE_ABI,
  SPRITE_NFT_ABI,
  STARTER_SPRITES,
} from "@/lib/contracts";
import { Sprite3DViewer } from "@/components/Sprite3DViewer";

interface SpriteListing {
  listingId: number;
  tokenId: number;
  spriteTypeId: number;
  sellerWallet: string;
  priceWei: string;
  active: boolean;
}

export default function MarketplacePage() {
  const { user, connectAndSignIn, refreshUser, switchToSepolia } = useWallet();

  const [listings, setListings] = useState<SpriteListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [equippingId, setEquippingId] = useState<number | null>(null);
  const [tokenIdInput, setTokenIdInput] = useState("");
  const [priceEthInput, setPriceEthInput] = useState("0.01");
  const [busyMsg, setBusyMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/marketplace/listings", {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setListings(data.listings ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/marketplace/listings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { listings: [] }))
      .then((data) => {
        if (active) setListings(data.listings ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function equipStarter(spriteType: number) {
    setError(null);
    if (!user) {
      await connectAndSignIn();
      return;
    }
    setEquippingId(spriteType);
    try {
      const res = await fetch("/api/profile/sprite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ spriteType, tokenId: null }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to equip sprite");
      }
      await refreshUser();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Equip failed");
    } finally {
      setEquippingId(null);
    }
  }

  async function handleBuyListing(listing: SpriteListing) {
    setError(null);
    setBusyMsg(null);
    if (!user) {
      await connectAndSignIn();
      return;
    }
    if (!CONTRACT_ADDRESSES.spriteMarketplace || !window.ethereum) {
      setError("SpriteMarketplace contract or MetaMask not configured.");
      return;
    }

    try {
      await switchToSepolia();
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const market = new ethers.Contract(
        CONTRACT_ADDRESSES.spriteMarketplace,
        SPRITE_MARKETPLACE_ABI,
        signer
      );
      setBusyMsg(`Buying Sprite #${listing.tokenId}...`);
      const tx = await market.buySprite(listing.listingId, {
        value: listing.priceWei,
      });
      await tx.wait();
      setBusyMsg("Sprite purchased!");
      await fetchListings();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Purchase failed");
      setBusyMsg(null);
    }
  }

  async function handleListSprite(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusyMsg(null);
    if (!user) {
      await connectAndSignIn();
      return;
    }
    if (
      !CONTRACT_ADDRESSES.spriteMarketplace ||
      !CONTRACT_ADDRESSES.spriteNft ||
      !window.ethereum
    ) {
      setError("Sprite contracts or MetaMask not configured.");
      return;
    }

    try {
      await switchToSepolia();
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const nft = new ethers.Contract(
        CONTRACT_ADDRESSES.spriteNft,
        SPRITE_NFT_ABI,
        signer
      );
      const market = new ethers.Contract(
        CONTRACT_ADDRESSES.spriteMarketplace,
        SPRITE_MARKETPLACE_ABI,
        signer
      );

      const tokenId = Number(tokenIdInput);
      const priceWei = ethers.parseEther(priceEthInput);

      const approved = await nft.isApprovedForAll(
        user.walletAddress,
        CONTRACT_ADDRESSES.spriteMarketplace
      );
      if (!approved) {
        setBusyMsg("Approving SpriteMarketplace...");
        const appTx = await nft.setApprovalForAll(
          CONTRACT_ADDRESSES.spriteMarketplace,
          true
        );
        await appTx.wait();
      }

      setBusyMsg(`Listing Token #${tokenId}...`);
      const tx = await market.listSprite(tokenId, priceWei);
      await tx.wait();
      setBusyMsg("Sprite listed!");
      setTokenIdInput("");
      await fetchListings();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Listing failed");
      setBusyMsg(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Piece Sprite Marketplace
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Equip free starter pieces or trade on-chain SpriteNFTs at fixed
            Sepolia ETH prices (first-come, first-served).
          </p>
        </div>
        <button
          onClick={fetchListings}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Sync Listings
        </button>
      </div>

      {busyMsg && <p className="text-sm text-emerald-400">{busyMsg}</p>}
      {error && <p className="text-sm text-rose-400">{error}</p>}

      {/* Starter Sprites */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-white">
            Standard Silver Pieces (Free)
          </h2>
          <p className="text-xs text-slate-400">
            Brushed-silver starter vehicles available to every player. Rare Gold
            editions appear in Sepolia listings below.
          </p>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STARTER_SPRITES.map((s) => {
            const isEquipped =
              user?.equippedTokenId === null &&
              user?.equippedSpriteType === s.id;
            return (
              <div
                key={s.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/50 p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-slate-950/70 ring-1 ring-slate-800">
                      <Sprite3DViewer modelUrl={s.modelUrl} size={72} />
                    </div>
                    <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300">
                      {s.rarity}
                    </span>
                  </div>
                  <h3 className="mt-3 font-semibold text-white">{s.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {s.description}
                  </p>
                </div>
                <button
                  onClick={() => equipStarter(s.id)}
                  disabled={equippingId === s.id || isEquipped}
                  className={`mt-4 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    isEquipped
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-slate-800 text-white hover:bg-emerald-500 hover:text-slate-950"
                  }`}
                >
                  {isEquipped ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Equipped
                    </>
                  ) : equippingId === s.id ? (
                    "Equipping..."
                  ) : (
                    "Equip Piece"
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Secondary Fixed-Price Listings + List Form */}
      <section className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <ShoppingBag className="h-5 w-5 text-emerald-400" />
            Active Fixed-Price Listings ({listings.length})
          </h2>

          {listings.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-800 p-10 text-center text-sm text-slate-400">
              No active secondary SpriteNFT listings found on Sepolia yet.
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {listings.map((item) => (
                <div
                  key={item.listingId}
                  className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-white">
                      Token #{item.tokenId}
                    </span>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                      {ethers.formatEther(item.priceWei)} ETH
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-xs text-slate-400">
                    Seller: {item.sellerWallet.slice(0, 6)}...
                    {item.sellerWallet.slice(-4)}
                  </p>
                  <button
                    onClick={() => handleBuyListing(item)}
                    className="mt-4 w-full rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
                  >
                    Buy Now ({ethers.formatEther(item.priceWei)} ETH)
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleListSprite}
          className="h-fit rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
        >
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Tag className="h-4 w-4 text-emerald-400" />
            List Owned Sprite
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Fixed-price listing on SpriteMarketplace (Sepolia).
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                SpriteNFT Token ID
              </label>
              <input
                type="number"
                min={1}
                required
                value={tokenIdInput}
                onChange={(e) => setTokenIdInput(e.target.value)}
                placeholder="e.g. 1"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Fixed Price (ETH)
              </label>
              <input
                type="text"
                required
                value={priceEthInput}
                onChange={(e) => setPriceEthInput(e.target.value)}
                placeholder="0.01"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 hover:text-slate-950"
            >
              List Sprite for Sale
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
