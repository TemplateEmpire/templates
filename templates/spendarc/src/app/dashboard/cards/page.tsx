"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Eye, EyeOff, Plus, Lock, Unlock } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { VIRTUAL_CARDS, type VirtualCard } from "@/lib/finance-data";
import { formatCurrency, maskNumber } from "@/lib/utils";
import { SITE_CONFIG } from "@/config/site";

function VirtualCardTile({ card }: { card: VirtualCard }) {
  const [flipped, setFlipped] = useState(false);
  const [revealed, setRevealed] = useState(false);

  return (
    <Card className="overflow-hidden">
      {/* 3D flip container */}
      <div
        role="button"
        tabIndex={0}
        className="relative mx-4 mt-4 h-40 cursor-pointer"
        style={{ perspective: "800px" }}
        onClick={() => setFlipped((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFlipped((v) => !v);
          }
        }}
        aria-label={flipped ? "Show card front" : "Show card back"}
        aria-pressed={flipped}
      >
        <motion.div
          className="relative h-full w-full"
          style={{ transformStyle: "preserve-3d" }}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          {/* Front */}
          <div
            className="card-surface absolute inset-0 flex flex-col justify-between rounded-xl p-4"
            style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
          >
            <div className="flex items-start justify-between">
              <span className="text-xs font-semibold uppercase tracking-widest text-(--card-text-muted)">
                {card.name}
              </span>
              <div className="h-8 w-12 rounded bg-(--card-surface)" />
            </div>
            <div>
              <p className="num font-mono text-lg font-semibold tracking-widest text-(--card-text)">
                {revealed ? `•••• •••• •••• ${card.lastFour}` : maskNumber(`0000000000000000${card.lastFour}`)}
              </p>
              <p className="mt-1 text-xs text-(--card-text-dim)">{SITE_CONFIG.name} Virtual Card</p>
            </div>
          </div>

          {/* Back */}
          <div
            className="card-surface absolute inset-0 flex flex-col justify-between rounded-xl p-4"
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <div className="mt-4 h-8 w-full rounded bg-(--card-overlay)" />
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs text-(--card-text-dim)">CVV</p>
                <p className="num font-mono font-semibold text-(--card-text)">
                  {revealed ? "•••" : "•••"}
                </p>
              </div>
              <div>
                <p className="text-xs text-(--card-text-dim)">Expires</p>
                <p className="num text-sm font-semibold text-(--card-text)">{card.expiry}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <CardHeader className="pb-2 pt-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-foreground">{card.name}</CardTitle>
          <Badge variant={card.frozen ? "frozen" : "active"}>{card.frozen ? "frozen" : "active"}</Badge>
        </div>
        <p className="num text-xs text-muted-foreground">
          •••• •••• •••• {card.lastFour}
        </p>
      </CardHeader>

      <CardContent className="pb-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Spent this month</span>
          <span className="num font-semibold text-foreground">{formatCurrency(card.spent)}</span>
        </div>
        <div className="mt-1 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Limit</span>
          <span className="num font-medium text-muted-foreground">{formatCurrency(card.limit)}</span>
        </div>
        {/* Utilisation bar */}
        <div className="mt-3 h-1.5 rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${(card.spent / card.limit) * 100}%` }}
          />
        </div>
      </CardContent>

      <CardFooter className="flex gap-2 pt-0">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 text-xs"
          onClick={() => setRevealed((v) => !v)}
        >
          {revealed ? <EyeOff className="mr-1 h-3 w-3" /> : <Eye className="mr-1 h-3 w-3" />}
          {revealed ? "Hide" : "Reveal"}
        </Button>
        <Button variant="outline" size="sm" className="flex-1 text-xs">
          {!card.frozen ? (
            <><Lock className="mr-1 h-3 w-3" /> Freeze</>
          ) : (
            <><Unlock className="mr-1 h-3 w-3" /> Unfreeze</>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function CardsPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Virtual Cards</h1>
            <p className="text-sm text-muted-foreground">Manage spend by card: click any card to flip it.</p>
          </div>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" /> New card
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {VIRTUAL_CARDS.map((card) => (
            <VirtualCardTile key={card.id} card={card} />
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
