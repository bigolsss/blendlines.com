"use client";

import { useState } from "react";
import {
  CloudOff,
  Loader2,
  Play,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

interface DemoBottomBannerProps {
  taskCount: number;
  completedCount: number;
  unsavedChangesCount?: number;
  onStartTour: () => void;
  onExitDemo: () => void;
  onGoogleSignIn?: () => Promise<void> | void;
  onStartFresh: () => void;
}

export function DemoBottomBanner({
  unsavedChangesCount = 0,
  onStartTour,
  onExitDemo,
  onGoogleSignIn,
  onStartFresh,
}: DemoBottomBannerProps) {
  const [signingIn, setSigningIn] = useState(false);

  const handleSaveWithGoogle = async () => {
    if (!onGoogleSignIn) {
      onExitDemo();
      return;
    }
    try {
      setSigningIn(true);
      await onGoogleSignIn();
    } catch {
      onExitDemo();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-3 rounded-xl border border-amber-500/35 bg-amber-50/85 px-3.5 py-3 text-foreground shadow-sm dark:border-amber-500/30 dark:bg-amber-950/25 sm:mb-4 sm:px-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-2.5 sm:items-center">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 sm:mt-0">
            <CloudOff className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-snug text-foreground">
              {unsavedChangesCount > 0
                ? `${unsavedChangesCount} ${unsavedChangesCount === 1 ? "update" : "updates"} only saved on this device`
                : "Guest preview — sign in with Google to save your board"}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {unsavedChangesCount > 0
                ? "Sign in with Google to keep your changes permanently and sync across phone & desktop."
                : "Everything works right away. When you sign in with Google, your edits transfer automatically."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          <Button
            type="button"
            onClick={handleSaveWithGoogle}
            disabled={signingIn}
            size="sm"
            className="h-10 flex-1 gap-2 bg-foreground px-4 text-xs font-semibold text-background hover:opacity-90 sm:h-9 sm:flex-none">
            {signingIn ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <GoogleMark className="h-4 w-4 shrink-0" />
            )}
            <span>Continue with Google</span>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-background/15 px-1.5 py-0.5 text-[10px] font-bold">
              <Sparkles className="h-2.5 w-2.5" />
              +75 XP
            </span>
          </Button>

          <Button
            type="button"
            onClick={onStartTour}
            variant="outline"
            size="sm"
            className="h-10 gap-1.5 bg-card/80 text-xs sm:h-9">
            <Play className="h-3.5 w-3.5" />
            <span>Quick Tour</span>
          </Button>

          <Button
            type="button"
            onClick={onStartFresh}
            variant="ghost"
            size="sm"
            className="h-10 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-foreground sm:h-9"
            title="Clear example tasks and start with a blank board">
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Clear board</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
