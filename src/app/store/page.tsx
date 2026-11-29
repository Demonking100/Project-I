"use client";

import React, { useState } from "react";
import { Card, Tabs, Chip, Button } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { useNestStore } from "@/store/useNestStore";
import { Lock, Check, Sparkles, Zap, Gem } from "lucide-react";

const STORE_ITEMS = [
  { id: "sage-hoodie", name: "Cozy Hoodie", cat: "Hoodies", price: 100, currency: "coins" as const, minLevel: 1 },
  { id: "garden-explorer", name: "Garden Explorer", cat: "Hats", price: 150, currency: "coins" as const, minLevel: 1 },
  { id: "scholar-set", name: "Scholar Set", cat: "Costumes", price: 220, currency: "coins" as const, minLevel: 2 },
  { id: "cozy-weekend", name: "Cozy Weekend", cat: "Shirts", price: 200, currency: "coins" as const, minLevel: 3 },
  { id: "cherry-blossom", name: "Cherry Blossom", cat: "Seasonal", price: 25, currency: "sprinkles" as const, minLevel: 4 },
  { id: "astronaut-suit", name: "Astronaut Suit", cat: "Costumes", price: 400, currency: "coins" as const, minLevel: 6 },
];

const ROOM_ITEMS = [
  { id: "bamboo-room", name: "Bamboo Study Room", price: 0, currency: "coins" as const, preview: "from-[#F7EFE4] to-[#E8F1DC]" },
  { id: "starlight-attic", name: "Starlight Attic", price: 120, currency: "coins" as const, preview: "from-[#E8E2FF] to-[#DCEEFF]" },
  { id: "cherry-garden", name: "Cherry Blossom Garden", price: 20, currency: "sprinkles" as const, preview: "from-[#FFE6EE] to-[#FCECD7]" },
  { id: "midnight-loft", name: "Midnight Study Loft", price: 180, currency: "coins" as const, preview: "from-[#CBD5E1] to-[#E2E8F0]" },
];

const CATEGORIES = ["All", "Hats", "Shirts", "Hoodies", "Costumes", "Seasonal"];

export default function StorePage() {
  const {
    level,
    coins,
    sprinkles,
    inventory,
    ownedRooms,
    equippedOutfit,
    equippedRoom,
    previewOutfit,
    xpBoostActive,
    setPreviewOutfit,
    buyOutfit,
    buyRoom,
    buyBooster,
    equipOutfit,
    equipRoom,
  } = useNestStore();

  const [tab, setTab] = useState<"outfits" | "rooms" | "boosters">("outfits");
  const [cat, setCat] = useState("All");

  const activeOutfit = previewOutfit ?? equippedOutfit;
  const filtered = STORE_ITEMS.filter((it) => (cat === "All" ? true : it.cat === cat));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Store</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Dress up Pando, customize your study room, or grab XP boosters!
          </p>
        </div>
        <div className="flex items-center gap-2.5 text-sm font-bold">
          <span className="nest-card px-4 py-2 inline-flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[var(--gold)] fill-[var(--gold)]" /> {coins.toLocaleString()}
          </span>
          <span className="nest-card px-4 py-2 text-[var(--purple)] inline-flex items-center gap-1.5">
            <Gem className="w-4 h-4" /> {sprinkles}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { value: "outfits", label: "Outfits" },
            { value: "rooms", label: "Room Themes" },
            { value: "boosters", label: "Boosters" },
          ]}
        />
        {tab === "outfits" && (
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
                {c}
              </Chip>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4 flex flex-col items-center justify-between gap-4 bg-gradient-to-b from-[#F5EDE1] to-[#FFFBF5] dark:from-[#2D2832] dark:to-[#27242D]">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Try Before You Buy
          </div>
          <Pando state="happy" outfit={activeOutfit} size={195} />
          <div className="flex gap-2 w-full">
            <Button variant="soft" onClick={() => setPreviewOutfit(null)} className="flex-1 text-xs">
              Reset
            </Button>
            {previewOutfit && !inventory.includes(previewOutfit) && (
              <Button
                onClick={() => {
                  const item = STORE_ITEMS.find((i) => i.id === previewOutfit);
                  if (item) buyOutfit(item.id, item.price, item.currency);
                }}
                className="flex-1 text-xs"
              >
                Buy Now
              </Button>
            )}
          </div>
        </Card>

        <div className="lg:col-span-8 space-y-5">
          {tab === "rooms" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ROOM_ITEMS.map((room) => {
                const owned = ownedRooms.includes(room.id);
                const equipped = equippedRoom === room.id;
                return (
                  <Card key={room.id} className="p-4 space-y-3">
                    <div className={`h-24 rounded-2xl bg-gradient-to-br ${room.preview} flex items-center justify-center font-display font-bold text-sm text-[#2B2A33]`}>
                      {room.name}
                    </div>
                    {owned ? (
                      <Button
                        variant={equipped ? "secondary" : "soft"}
                        onClick={() => equipRoom(room.id)}
                        className="w-full text-xs py-1.5"
                      >
                        {equipped ? (
                          <span className="inline-flex items-center gap-1">
                            Equipped on Home <Check className="w-3.5 h-3.5" />
                          </span>
                        ) : (
                          "Equip Room"
                        )}
                      </Button>
                    ) : (
                      <Button
                        onClick={() => buyRoom(room.id, room.price, room.currency)}
                        className="w-full text-xs py-1.5"
                      >
                        Buy {room.currency === "sprinkles" ? <Gem className="w-3.5 h-3.5 inline" /> : <Zap className="w-3.5 h-3.5 inline" />} {room.price}
                      </Button>
                    )}
                  </Card>
                );
              })}
            </div>
          ) : tab === "boosters" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card className="p-5 space-y-3 bg-[var(--purple-soft)]/50">
                <div className="font-display font-bold text-lg flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[var(--purple)]" /> 2x XP Study Potion
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  Doubles the XP earned on your very next completed task or focus session!
                </p>
                <Button
                  onClick={() => buyBooster("xp-boost", 80)}
                  disabled={xpBoostActive || coins < 80}
                  className="w-full text-xs"
                >
                  {xpBoostActive ? (
                    <span className="inline-flex items-center gap-1">
                      Active Now <Check className="w-3.5 h-3.5" />
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      Buy <Zap className="w-3.5 h-3.5" /> 80 Coins
                    </span>
                  )}
                </Button>
              </Card>

              <Card className="p-5 space-y-3 bg-[var(--gold-soft)]/50">
                <div className="font-display font-bold text-lg flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[var(--gold)]" /> +30 Energy Snack
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  Instantly restores +30 Energy so Pando can go on more adventures!
                </p>
                <Button
                  onClick={() => buyBooster("energy-snack", 60)}
                  disabled={coins < 60}
                  className="w-full text-xs"
                >
                  <span className="inline-flex items-center gap-1">
                    Buy <Zap className="w-3.5 h-3.5" /> 60 Coins
                  </span>
                </Button>
              </Card>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {filtered.map((item) => {
                const owned = inventory.includes(item.id);
                const equipped = equippedOutfit === item.id;
                const locked = level < item.minLevel;

                return (
                  <Card
                    key={item.id}
                    onClick={() => !locked && setPreviewOutfit(item.id)}
                    className={`p-4 flex flex-col items-center text-center gap-2 ${
                      previewOutfit === item.id ? "ring-2 ring-[var(--primary)]" : ""
                    }`}
                  >
                    <Pando state="idle" outfit={item.id} size={90} interactive={false} />
                    <div className="font-display font-bold text-sm">{item.name}</div>

                    {locked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-muted)]">
                        <Lock className="w-3 h-3" /> Unlocks Lvl {item.minLevel}
                      </span>
                    ) : owned ? (
                      <Button
                        variant={equipped ? "secondary" : "soft"}
                        onClick={(e) => {
                          e.stopPropagation();
                          equipOutfit(item.id);
                        }}
                        className="w-full text-xs py-1.5"
                      >
                        {equipped ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Equipped
                          </>
                        ) : (
                          "Equip"
                        )}
                      </Button>
                    ) : (
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          buyOutfit(item.id, item.price, item.currency);
                        }}
                        className="w-full text-xs py-1.5"
                      >
                        {item.currency === "sprinkles" ? <Gem className="w-3.5 h-3.5 inline" /> : <Zap className="w-3.5 h-3.5 inline" />} {item.price}
                      </Button>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
