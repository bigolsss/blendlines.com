"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { CompletionToast } from "./CompletionToast";
import { useAuth } from "@/lib/supabase/auth-context";
import {
  ONBOARDING_DISMISSED_KEY,
  ONBOARDING_PROGRESS_KEY,
  ONBOARDING_QUESTS,
  TOTAL_ONBOARDING_POINTS,
  type OnboardingQuestId,
  calculateOnboardingPoints,
  getCompletedQuestCount,
  getNextRank,
  getQuestById,
  getRankForPoints,
  loadSavedQuestProgress,
  normalizeQuestId,
  saveQuestProgress,
} from "@/lib/onboarding-quests";

declare global {
  interface Window {
    markOnboardingComplete?: (stepId: string) => void;
  }
}

interface OnboardingChecklistProps {
  onSignInWithGoogle?: () => Promise<void> | void;
  onShowTemplates?: () => void;
}

export function OnboardingChecklist({
  onSignInWithGoogle,
  onShowTemplates,
}: OnboardingChecklistProps = {}) {
  const { user, signInWithGoogle } = useAuth();
  const [completedMap, setCompletedMap] = useState<
    Partial<Record<OnboardingQuestId, boolean>>
  >({});
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [justCompleted, setJustCompleted] = useState<OnboardingQuestId | null>(null);
  const [showMasterToast, setShowMasterToast] = useState(false);
  const hasShownMasterToast = useRef(false);

  const earnedPoints = calculateOnboardingPoints(completedMap);
  const completedCount = getCompletedQuestCount(completedMap);
  const totalCount = ONBOARDING_QUESTS.length;
  const progressPct = Math.round((earnedPoints / TOTAL_ONBOARDING_POINTS) * 100);
  const currentRank = getRankForPoints(earnedPoints);
  const nextRank = getNextRank(earnedPoints);
  const allCompleted = completedCount === totalCount;

  // Hydrate quest progress from localStorage
  useEffect(() => {
    const saved = loadSavedQuestProgress();
    setCompletedMap(saved);

    const dismissed = localStorage.getItem(ONBOARDING_DISMISSED_KEY);
    if (dismissed === "true") {
      setIsDismissed(true);
    }

    if (getCompletedQuestCount(saved) === ONBOARDING_QUESTS.length) {
      hasShownMasterToast.current = true;
    }

    setIsReady(true);
  }, []);

  const markComplete = useCallback((rawStepId: string) => {
    const questId = normalizeQuestId(rawStepId);
    if (!questId) return;

    setCompletedMap((prev) => {
      if (prev[questId]) return prev;

      const prevPoints = calculateOnboardingPoints(prev);
      const prevRank = getRankForPoints(prevPoints);
      const nextMap: Partial<Record<OnboardingQuestId, boolean>> = {
        ...prev,
        [questId]: true,
      };
      const nextPoints = calculateOnboardingPoints(nextMap);
      const nextRankObj = getRankForPoints(nextPoints);
      const quest = getQuestById(questId);

      saveQuestProgress(nextMap);

      setJustCompleted(questId);
      setTimeout(() => setJustCompleted(null), 2200);

      if (quest) {
        const rankedUp = nextRankObj.id !== prevRank.id;
        toast.success(
          rankedUp
            ? `+${quest.points} XP · Ranked up to ${nextRankObj.title}!`
            : `+${quest.points} XP · ${quest.label}`,
          {
            description: `${nextPoints}/${TOTAL_ONBOARDING_POINTS} XP (${nextRankObj.title})`,
            duration: 3200,
          }
        );
      }

      return nextMap;
    });
  }, []);

  // Automatically award the Google Sign-In quest when authenticated
  useEffect(() => {
    if (!isReady || !user) return;
    if (!completedMap.save_account) {
      markComplete("save_account");
    }
  }, [isReady, user, completedMap.save_account, markComplete]);

  // Show master completion celebration toast when all quests are complete
  useEffect(() => {
    if (isReady && allCompleted && !hasShownMasterToast.current) {
      hasShownMasterToast.current = true;
      const showTimer = setTimeout(() => setShowMasterToast(true), 450);
      const hideTimer = setTimeout(() => setShowMasterToast(false), 5500);
      return () => {
        clearTimeout(showTimer);
        clearTimeout(hideTimer);
      };
    }
  }, [isReady, allCompleted]);

  // Expose window callback + custom event listeners
  useEffect(() => {
    window.markOnboardingComplete = markComplete;

    const handleCustomComplete = (event: Event) => {
      const detail = (event as CustomEvent<{ stepId?: string }>).detail;
      if (detail?.stepId) markComplete(detail.stepId);
    };

    const handleOpenPanel = () => {
      setIsDismissed(false);
      setIsExpanded(true);
      localStorage.removeItem(ONBOARDING_DISMISSED_KEY);
    };

    const handleKeyReset = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === "O") {
        e.preventDefault();
        setCompletedMap({});
        setIsDismissed(false);
        setShowMasterToast(false);
        hasShownMasterToast.current = false;
        localStorage.removeItem(ONBOARDING_PROGRESS_KEY);
        localStorage.removeItem(ONBOARDING_DISMISSED_KEY);
      }
    };

    window.addEventListener("blendlines:complete-quest", handleCustomComplete);
    window.addEventListener("blendlines:open-quests", handleOpenPanel);
    document.addEventListener("keydown", handleKeyReset);

    return () => {
      delete window.markOnboardingComplete;
      window.removeEventListener("blendlines:complete-quest", handleCustomComplete);
      window.removeEventListener("blendlines:open-quests", handleOpenPanel);
      document.removeEventListener("keydown", handleKeyReset);
    };
  }, [markComplete]);

  const handleResetQuests = () => {
    setCompletedMap(user ? { save_account: true } : {});
    saveQuestProgress(user ? { save_account: true } : {});
    hasShownMasterToast.current = false;
    toast.message("Quests reset", {
      description: "Replay the board quests anytime to brush up.",
    });
  };

  const handleGoogleAction = async () => {
    if (onSignInWithGoogle) {
      await onSignInWithGoogle();
    } else {
      await signInWithGoogle();
    }
  };

  if (!isReady || isDismissed) return null;

  // Put uncompleted quests first so the user always sees what to try next
  const nextRecommendedQuest = ONBOARDING_QUESTS.find((q) => !completedMap[q.id]);

  return (
    <>
      <CompletionToast
        visible={showMasterToast}
        points={earnedPoints}
        rankTitle={currentRank.title}
        onDismiss={() => setShowMasterToast(false)}
      />

      {/* Positioned bottom-left on mobile so it NEVER collides with the bottom-right + FAB */}
      <div className="fixed bottom-4 left-4 z-30 flex flex-col items-start gap-2 sm:bottom-14 sm:left-auto sm:right-4 sm:items-end">
        {isExpanded && (
          <div className="flex max-h-[min(560px,calc(100dvh-120px))] w-[min(360px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl">
            {/* Header with Rank & XP bar */}
            <div className="bg-primary px-4 py-3.5 text-primary-foreground">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Trophy className="h-4 w-4 text-[var(--brand)]" />
                    <span className="text-sm font-bold tracking-tight">
                      Board Quests
                    </span>
                    <span className="rounded-full bg-primary-foreground/15 px-2 py-0.5 text-[10px] font-semibold">
                      {currentRank.title}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-primary-foreground/75">
                    {nextRank
                      ? `${nextRank.minPoints - earnedPoints} XP to reach ${nextRank.title}`
                      : "All quests mastered — you know the full board!"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsDismissed(true);
                    setIsExpanded(false);
                    localStorage.setItem(ONBOARDING_DISMISSED_KEY, "true");
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-primary-foreground/75 transition-colors hover:bg-primary-foreground/15 hover:text-primary-foreground"
                  aria-label="Hide quests">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* XP Progress bar */}
              <div className="mt-3 flex items-center gap-2.5">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-primary-foreground/20">
                  <div
                    className="h-full rounded-full bg-[var(--brand)] transition-all duration-500 ease-out"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="text-xs font-bold tabular-nums">
                  {earnedPoints}/{TOTAL_ONBOARDING_POINTS} XP
                </span>
              </div>
            </div>

            {/* Quest List */}
            <div className="flex-1 space-y-2 overflow-y-auto p-3">
              {allCompleted ? (
                <div className="py-5 text-center">
                  <div className="mb-2.5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--chart-3)]/15 text-[var(--chart-3)]">
                    <Award className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-bold text-foreground">
                    Board Master · {TOTAL_ONBOARDING_POINTS} XP
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    You&apos;ve unlocked every workflow skill on BlendLines.
                  </p>
                </div>
              ) : (
                ONBOARDING_QUESTS.map((quest, index) => {
                  const isDone = Boolean(completedMap[quest.id]);
                  const isNext = nextRecommendedQuest?.id === quest.id;
                  const isFlashing = justCompleted === quest.id;

                  return (
                    <div
                      key={quest.id}
                      className={`rounded-xl border p-2.5 transition-all duration-300 ${
                        isDone
                          ? "border-emerald-500/30 bg-emerald-500/5"
                          : isFlashing
                            ? "border-[var(--brand)] bg-[var(--brand)]/10 scale-[1.01]"
                            : isNext
                              ? "border-[var(--brand)]/50 bg-secondary/70"
                              : "border-border bg-background/60"
                      }`}>
                      <div className="flex items-start gap-2.5">
                        <div
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                            isDone
                              ? "bg-[var(--chart-3)] text-white"
                              : isNext
                                ? "bg-[var(--brand)] text-[var(--brand-foreground)]"
                                : "bg-muted text-muted-foreground"
                          }`}>
                          {isDone ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <span className="text-[10px] font-bold tabular-nums">
                              {index + 1}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p
                              className={`text-xs font-semibold leading-snug ${
                                isDone
                                  ? "text-muted-foreground line-through"
                                  : "text-foreground"
                              }`}>
                              {quest.label}
                            </p>
                            <span
                              className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                                isDone
                                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                  : "bg-[var(--brand)]/12 text-[var(--brand)]"
                              }`}>
                              {isDone ? "Earned" : `+${quest.points} XP`}
                            </span>
                          </div>

                          {!isDone && (
                            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                              {quest.description}
                            </p>
                          )}

                          {!isDone && quest.id === "save_account" && !user && (
                            <button
                              type="button"
                              onClick={handleGoogleAction}
                              className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-semibold text-background transition-opacity hover:opacity-90">
                              <Sparkles className="h-3 w-3" />
                              <span>Sign in with Google (+{quest.points} XP)</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer actions */}
            <div className="flex items-center justify-between gap-2 border-t border-border bg-secondary/40 px-3 py-2">
              {onShowTemplates ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsExpanded(false);
                    onShowTemplates();
                  }}
                  className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
                  Browse templates
                </button>
              ) : (
                <span className="text-[11px] text-muted-foreground">
                  {completedCount}/{totalCount} quests done
                </span>
              )}
              <button
                type="button"
                onClick={handleResetQuests}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground">
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        )}

        {/* Compact floating quest pill */}
        <button
          type="button"
          onClick={() => setIsExpanded((v) => !v)}
          className={`flex h-11 items-center gap-2 rounded-full px-3.5 shadow-lg transition-all duration-200 hover:scale-[1.03] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 sm:h-10 ${
            allCompleted
              ? "bg-[var(--chart-3)] text-white"
              : "bg-primary text-primary-foreground"
          }`}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? "Hide learning quests" : "Show learning quests"}>
          {allCompleted ? (
            <Trophy className="h-4 w-4 shrink-0" />
          ) : (
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              className="shrink-0 -rotate-90"
              aria-hidden="true">
              <circle
                cx="8"
                cy="8"
                r="6"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.25"
                strokeWidth="2.2"
              />
              <circle
                cx="8"
                cy="8"
                r="6"
                fill="none"
                stroke="var(--brand)"
                strokeWidth="2.2"
                strokeDasharray={`${2 * Math.PI * 6}`}
                strokeDashoffset={`${2 * Math.PI * 6 * (1 - progressPct / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
          )}
          <span className="text-xs font-bold tabular-nums">
            {allCompleted
              ? `${earnedPoints} XP · Master`
              : `${earnedPoints} XP · ${completedCount}/${totalCount}`}
          </span>
          {isExpanded ? (
            <ChevronDown className="h-3.5 w-3.5 opacity-70" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 opacity-70" />
          )}
        </button>
      </div>
    </>
  );
}
