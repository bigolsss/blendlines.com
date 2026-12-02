"use client";

import { useState, useEffect } from "react";
import { ArrowRight, CheckCircle2, Cloud, Layers, Trophy, Zap } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface WelcomeModalProps {
  onClose: () => void;
  onStartWithTemplate: () => void;
  onStartFromScratch: () => void;
  onSignInWithGoogle?: () => Promise<void> | void;
}

export function WelcomeModal({
  onClose,
  onStartWithTemplate,
  onStartFromScratch,
  onSignInWithGoogle,
}: WelcomeModalProps) {
  const [step, setStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 80);
    return () => clearTimeout(timer);
  }, []);

  const handleStartWithTemplate = () => {
    onStartWithTemplate();
    onClose();
  };

  const handleStartFromScratch = () => {
    onStartFromScratch();
    onClose();
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto p-0 sm:max-w-lg">
        {step === 0 ? (
          <div className="relative overflow-hidden bg-[#121110] p-6 text-white sm:p-8">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              }}
            />

            <div className="relative z-10">
              <div
                className={`mb-5 flex items-center justify-between pr-8 transition-opacity duration-500 ${
                  isVisible ? "opacity-100" : "opacity-0"
                }`}>
                <div>
                  <span className="font-syne text-xl font-extrabold tracking-[-0.035em] text-white sm:text-2xl">
                    BLEND
                  </span>
                  <span className="font-syne text-xl font-extrabold tracking-[-0.035em] text-[var(--brand)] sm:text-2xl">
                    LINES
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/90">
                  <Trophy className="h-3 w-3 text-[var(--brand)]" />
                  500 XP Quests
                </span>
              </div>

              <DialogTitle
                className={`mb-3 text-2xl font-bold leading-tight text-white transition-all duration-500 sm:text-3xl ${
                  isVisible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
                }`}>
                Two clients, a side project, and one calm board.
              </DialogTitle>

              <DialogDescription
                className={`mb-5 text-sm leading-relaxed text-white/70 sm:text-base ${
                  isVisible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
                }`}>
                Sort work by client or project, share clean status links, and earn XP as you learn the board.
              </DialogDescription>

              <div className="mb-5 space-y-2.5">
                {[
                  "Color-code tasks by client, job, or personal life",
                  "Move work across To Do → In Progress → Review → Done",
                  "Share read-only client update links with built-in feedback",
                  "Earn up to 500 XP across 8 quick onboarding quests",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-white/80">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              {/* Explicit save notice */}
              <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-white/15 bg-white/5 p-3 text-xs text-white/80">
                <Cloud className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" />
                <span>
                  <strong className="text-white">Good to know:</strong> You can explore right away without an account, and{" "}
                  <strong className="text-white">sign in with Google anytime to save &amp; sync</strong> your updates (+75 XP).
                </span>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <Button
                  type="button"
                  onClick={() => setStep(1)}
                  size="lg"
                  className="h-11 w-full bg-white font-semibold text-[#111] hover:bg-white/90 sm:w-auto sm:flex-1">
                  Explore the board
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>

                {onSignInWithGoogle && (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      onClose();
                      void onSignInWithGoogle();
                    }}
                    className="h-11 border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white">
                    Sign in with Google
                  </Button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 sm:p-7">
            <div className="mb-5 text-center">
              <DialogTitle className="text-xl font-bold">
                How do you want to start?
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm text-muted-foreground">
                You can switch templates or clear the board anytime.
              </DialogDescription>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleStartWithTemplate}
                className="group relative overflow-hidden rounded-xl border-2 border-primary/20 bg-primary p-5 text-left text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary-foreground/15">
                  <Zap className="h-5 w-5" />
                </div>

                <h3 className="mb-1 text-base font-bold">Show me an example</h3>

                <p className="mb-3 text-xs leading-relaxed text-primary-foreground/75">
                  Load a ready-made board so you can test filters, subtasks, and client sharing right away.
                </p>

                <div className="flex items-center gap-1 text-xs font-semibold">
                  <span>Browse templates</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>

              <button
                type="button"
                onClick={handleStartFromScratch}
                className="group relative overflow-hidden rounded-xl border-2 border-border bg-card p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-md">
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <Layers className="h-5 w-5" />
                </div>

                <h3 className="mb-1 text-base font-bold text-foreground">
                  Start with sample tasks
                </h3>

                <p className="mb-3 text-xs leading-relaxed text-muted-foreground">
                  Jump straight onto the board with our interactive XP quests guiding you at your own pace.
                </p>

                <div className="flex items-center gap-1 text-xs font-semibold text-foreground">
                  <span>Open board</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            </div>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[36px] px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
                Skip for now
              </button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
