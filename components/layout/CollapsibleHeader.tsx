"use client";

import { useState, useEffect } from "react";
import { BookOpen, ChevronDown, ChevronUp, Sun, Moon, Trophy } from "lucide-react";
import { useTheme } from "@teispace/next-themes";
import { UserProfile } from "@/components/auth/user-profile";
import { GitHubIcon } from "@/components/ui/github-icon";
import { openOnboardingQuestsPanel } from "@/lib/onboarding-quests";
import { siteConfig } from "@/lib/seo";
import logger from "@/lib/logger";
import Link from "next/link";

interface CollapsibleHeaderProps {
  completedToday: number;
  totalTaskCount: number;
  doingCount: number;
  waitingCount: number;
  doneCount: number;
  archivedCount: number;
  visibleColumnsCount: number;
  completionPercentage: number;
  isDemoMode?: boolean;
  isSyncing?: boolean;
  hasError?: boolean;
  onStartTour?: () => void;
  showGoals?: boolean;
  onToggleGoals?: () => void;
  onAddTask?: () => void;
}

export function CollapsibleHeader({
  completedToday: _completedToday,
  totalTaskCount,
  doingCount,
  waitingCount: _waitingCount,
  doneCount,
  archivedCount: _archivedCount,
  visibleColumnsCount: _visibleColumnsCount,
  completionPercentage,
  isDemoMode = false,
  isSyncing = false,
  hasError = false,
  onStartTour,
  showGoals: _showGoals = false,
  onToggleGoals: _onToggleGoals,
  onAddTask,
}: CollapsibleHeaderProps) {
  const [isStatsVisible, setIsStatsVisible] = useState(true);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    try {
      const savedStatsVisible = localStorage.getItem("signalStatsVisible");
      if (savedStatsVisible !== null) {
        setIsStatsVisible(savedStatsVisible === "true");
      }
    } catch (error) {
      logger.warn("Could not access localStorage", error);
    }
  }, []);

  const handleToggleStats = () => {
    const newState = !isStatsVisible;
    setIsStatsVisible(newState);
    try {
      localStorage.setItem("signalStatsVisible", String(newState));
    } catch (error) {
      logger.warn("Could not save to localStorage", error);
    }
  };

  return (
    <>
      {/* Top Progress Bar - Signal Design */}
      <div className="signal-progress-bar">
        <div
          className="signal-progress-bar-fill"
          style={{ width: `${completionPercentage}%` }}
        />
      </div>

      {/* Header - Signal Design */}
      <header className="mb-3 pt-2 sm:mb-5 sm:pt-4">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-3 sm:gap-4 sm:pb-4">
          {/* Logo + Desktop Stats */}
          <div className="flex min-w-0 items-center gap-4">
            <h1 className="font-syne text-xl font-extrabold tracking-[-0.035em] text-foreground sm:text-3xl">
              BLEND<span className="text-[var(--brand)]">LINES</span>
            </h1>

            {isStatsVisible && (
              <div className="hidden items-center gap-5 text-sm text-muted-foreground lg:flex">
                <span>
                  <b className="tabular-nums text-foreground">{totalTaskCount}</b> tasks
                </span>
                <span>
                  <b className="tabular-nums text-[var(--brand)]">{doingCount}</b> review
                </span>
                <span>
                  <b className="tabular-nums text-[var(--chart-3)]">{doneCount}</b> done
                </span>
              </div>
            )}
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={handleToggleStats}
              className="hidden h-9 items-center gap-1 rounded-md border border-transparent px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 lg:flex"
              aria-label={isStatsVisible ? "Hide stats" : "Show stats"}>
              {isStatsVisible ? (
                <>
                  <ChevronUp className="h-4 w-4" />
                  <span>Hide</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4" />
                  <span>Stats</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={openOnboardingQuestsPanel}
              className="flex h-10 w-10 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 sm:h-9 sm:w-9"
              title="Board Quests & XP"
              aria-label="Open learning quests and XP">
              <Trophy className="h-4 w-4 text-[var(--brand)]" />
            </button>

            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="flex h-10 w-10 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 sm:h-9 sm:w-9"
              aria-label="Toggle dark mode">
              <Sun className="hidden h-4 w-4 dark:block" />
              <Moon className="h-4 w-4 dark:hidden" />
            </button>

            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="View source on GitHub"
              aria-label="View source on GitHub"
              className="flex h-10 w-10 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 sm:h-9 sm:w-9">
              <GitHubIcon className="h-4 w-4" />
            </a>

            <Link
              href="/blog"
              aria-label="Read the BlendLines blog"
              className="hidden h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 md:flex">
              <BookOpen className="h-4 w-4" />
              <span>Blog</span>
            </Link>

            {isDemoMode && onStartTour && (
              <button
                type="button"
                onClick={onStartTour}
                className="hidden h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 md:flex">
                Tour
              </button>
            )}

            {onAddTask && (
              <button
                type="button"
                onClick={onAddTask}
                className="hidden h-9 items-center gap-1.5 rounded-md bg-foreground px-3.5 text-sm font-semibold text-background transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 md:flex">
                + New Task
              </button>
            )}

            <UserProfile isSyncing={isSyncing} hasError={hasError} />
          </div>
        </div>

        {/* Compact Mobile/Tablet Stats Row */}
        {isStatsVisible && (
          <div className="flex items-center justify-between pt-2.5 lg:hidden">
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>
                <b className="tabular-nums text-foreground">{totalTaskCount}</b> tasks
              </span>
              <span>
                <b className="tabular-nums text-[var(--brand)]">{doingCount}</b> review
              </span>
              <span>
                <b className="tabular-nums text-[var(--chart-3)]">{doneCount}</b> done
              </span>
            </div>
            <span className="text-xs font-medium tabular-nums text-muted-foreground">
              {completionPercentage}% complete
            </span>
          </div>
        )}
      </header>
    </>
  );
}
