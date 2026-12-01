"use client";

import { toast } from "sonner";
import { Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CelebrationToastProps {
  onStartReal: () => void;
  onContinue: () => void;
}

export function showCelebrationToast({
  onStartReal,
  onContinue,
}: CelebrationToastProps) {
  const toastId = toast.custom(
    (t) => (
      <div
        className="
          relative overflow-hidden rounded-lg border border-border 
          bg-background dark:bg-zinc-900 shadow-lg
          animate-in slide-in-from-top-4 fade-in duration-200
          w-[320px] max-w-[calc(100vw-32px)]
        "
      >
        <div className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              <div className="bg-amber-500/10 rounded-full p-2">
                <Trophy className="w-5 h-5 text-amber-500" />
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">
                Congratulations!
              </p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                You completed your first task. Keep up the momentum!
              </p>
            </div>
            
            <button
              onClick={() => toast.dismiss(t)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex gap-2 mt-4">
            <Button
              size="sm"
              className="flex-1 h-8 text-xs"
              onClick={() => {
                toast.dismiss(t);
                onStartReal();
              }}
            >
              Sign up
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 h-8 text-xs"
              onClick={() => {
                toast.dismiss(t);
                onContinue();
              }}
            >
              Keep exploring
            </Button>
          </div>
        </div>
      </div>
    ),
    {
      duration: 8000,
      id: "celebration-toast",
    }
  );

  return toastId;
}
