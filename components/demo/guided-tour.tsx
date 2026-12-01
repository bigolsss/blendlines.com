"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { TooltipSystem, TooltipStep } from "./tooltip-system";

interface GuidedTourProps {
  isActive: boolean;
  onComplete: () => void;
  onSkip: () => void;
  onAddTask?: (
    columnId?: "tasks" | "waiting" | "doing" | "done",
    tag?: string | null
  ) => Promise<void>;
}

export function GuidedTour({
  isActive,
  onComplete,
  onSkip,
  onAddTask,
}: GuidedTourProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    if (isActive) {
      setCurrentStepIndex(0);
    }
  }, [isActive]);

  const tourSteps: TooltipStep[] = useMemo(
    () => [
      {
        id: "welcome",
        title: "Quick 30-second tour",
        content:
          "Let's walk through the essentials: tagging projects, moving work forward (works on phone & desktop), sharing client updates, and saving with Google.",
        targetSelector: "main",
        position: "center",
        action: "manual",
        highlightElement: false,
      },
      {
        id: "use-filters",
        title: "Filter by client or project",
        content:
          "Tap any filter pill to focus on one client at a time. You can also rename, recolor, or create new project filters right here.",
        targetSelector: "[data-board-filter='true']",
        position: "bottom",
        action: "manual",
        highlightElement: true,
      },
      {
        id: "card-controls",
        title: "Tag, split, or move any card",
        content:
          "Tap the tag badge to switch projects, use + Sub for subtasks, or open the card menu (•••) to move columns on mobile, run AI breakdown, or ask a client for input.",
        targetSelector: "[data-card-options-trigger='true']",
        position: "top",
        action: "manual",
        highlightElement: true,
        onBeforeShow: async () => {
          const existingCard = document.querySelector("[data-card-id]");
          if (!existingCard && onAddTask) {
            await onAddTask("tasks");
          }
        },
      },
      {
        id: "share-client-update",
        title: "Share clean client updates",
        content:
          "Open Share Client Update to copy a weekly summary or generate a live read-only status page showing only tasks marked Client Visible.",
        targetSelector: '[data-client-share-trigger="true"]',
        position: "bottom",
        action: "manual",
        highlightElement: true,
      },
      {
        id: "save-google",
        title: "Save with Google (+75 XP)",
        content:
          "When you're ready to keep your board permanently and sync across phone and desktop, tap Save with Google. Any edits you made here transfer automatically!",
        targetSelector: '[data-google-signin-trigger="header"]',
        position: "bottom",
        action: "manual",
        highlightElement: true,
      },
    ],
    [onAddTask]
  );

  const handleStepChange = useCallback((index: number) => {
    setCurrentStepIndex(index);
  }, []);

  const handleComplete = useCallback(() => {
    localStorage.setItem("guidedTourCompleted", "true");
    localStorage.setItem("guidedTourCompletedAt", new Date().toISOString());
    onComplete();
  }, [onComplete]);

  const handleSkip = useCallback(() => {
    localStorage.setItem("guidedTourSkipped", "true");
    localStorage.setItem("guidedTourSkippedAt", new Date().toISOString());
    onSkip();
  }, [onSkip]);

  return (
    <TooltipSystem
      steps={tourSteps}
      isActive={isActive}
      onComplete={handleComplete}
      onSkip={handleSkip}
      currentStepIndex={currentStepIndex}
      onStepChange={handleStepChange}
    />
  );
}

export function hasCompletedGuidedTour(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("guidedTourCompleted") === "true";
}

export function hasSkippedGuidedTour(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("guidedTourSkipped") === "true";
}

export function resetGuidedTour(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("guidedTourCompleted");
  localStorage.removeItem("guidedTourSkipped");
  localStorage.removeItem("guidedTourCompletedAt");
  localStorage.removeItem("guidedTourSkippedAt");
}
