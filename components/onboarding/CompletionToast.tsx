"use client";

import { useEffect, useState } from "react";
import { Trophy, X } from "lucide-react";

interface CompletionToastProps {
  visible: boolean;
  points?: number;
  rankTitle?: string;
  onDismiss: () => void;
}

export function CompletionToast({
  visible,
  points = 500,
  rankTitle = "Board Master",
  onDismiss,
}: CompletionToastProps) {
  const [particles, setParticles] = useState<
    Array<{ id: number; x: number; y: number; delay: number }>
  >([]);

  useEffect(() => {
    if (visible) {
      const newParticles = Array.from({ length: 12 }, (_, i) => ({
        id: i,
        x: Math.cos((i / 12) * Math.PI * 2) * 48,
        y: Math.sin((i / 12) * Math.PI * 2) * 48,
        delay: i * 40,
      }));
      setParticles(newParticles);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="fixed left-4 right-4 top-6 z-50 flex justify-center sm:left-auto sm:right-6 sm:justify-end toast-in">
      <div className="relative w-full max-w-xs overflow-hidden rounded-2xl border border-border bg-primary p-4 text-primary-foreground shadow-2xl">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {particles.map((p) => (
            <div
              key={p.id}
              className="particle absolute h-1.5 w-1.5 rounded-full bg-[var(--brand)]"
              style={
                {
                  left: "50%",
                  top: "50%",
                  animationDelay: `${p.delay}ms`,
                  "--x": `${p.x}px`,
                  "--y": `${p.y}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        <div className="relative flex items-start gap-3">
          <div className="icon-bounce flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--chart-3)] text-white">
            <Trophy className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">
              {rankTitle} Unlocked · {points} XP
            </p>
            <p className="mt-0.5 text-xs text-primary-foreground/75">
              You&apos;ve completed every BlendLines quest. Time to ship!
            </p>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-primary-foreground/70 transition-colors hover:bg-primary-foreground/15 hover:text-primary-foreground"
            aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
