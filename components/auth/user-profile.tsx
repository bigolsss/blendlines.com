"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  LogOut,
  User as UserIcon,
  ChevronDown,
  Cloud,
  CloudOff,
  Loader2,
  Trophy,
} from "lucide-react";
import { useAuth } from "@/lib/supabase/auth-context";
import { openOnboardingQuestsPanel } from "@/lib/onboarding-quests";

function GoogleGlyph({ className }: { className?: string }) {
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

interface UserProfileProps {
  isSyncing?: boolean;
  hasError?: boolean;
}

export function UserProfile({
  isSyncing = false,
  hasError = false,
}: UserProfileProps = {}) {
  const { user, loading, signOut, signInWithGoogle } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      setIsOpen(false);
      router.push("/");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const handleSignIn = async () => {
    try {
      setIsSigningIn(true);
      await signInWithGoogle();
    } catch (error) {
      console.error("Error signing in:", error);
      router.push("/login");
    } finally {
      setIsSigningIn(false);
    }
  };

  if (loading) {
    return (
      <div className="h-10 w-24 rounded-full bg-muted animate-pulse" />
    );
  }

  if (!user) {
    return (
      <button
        type="button"
        onClick={handleSignIn}
        disabled={isSigningIn}
        data-google-signin-trigger="header"
        className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-sm transition-all hover:border-[var(--brand)] hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:opacity-60 sm:px-4 sm:text-sm"
        title="Sign in with Google to save your board across devices"
        aria-label="Sign in with Google to save your board">
        {isSigningIn ? (
          <Loader2 className="h-4 w-4 animate-spin text-[var(--brand)]" />
        ) : (
          <GoogleGlyph className="h-4 w-4 shrink-0" />
        )}
        <span className="sm:hidden">Sign in</span>
        <span className="hidden sm:inline">Save with Google</span>
      </button>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-10 items-center gap-1.5 rounded-full border border-transparent p-1 pr-2 transition-colors hover:border-border hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        title="Account & sync status"
        aria-label="Open account menu"
        aria-haspopup="menu"
        aria-expanded={isOpen}>
        <Avatar
          className="h-8 w-8 transition-all duration-300"
          style={{
            boxShadow: isSyncing
              ? "0 0 0 2px var(--chart-2)"
              : hasError
                ? "0 0 0 2px var(--destructive)"
                : "none",
          }}>
          <AvatarImage src={user.user_metadata.avatar_url} />
          <AvatarFallback className="bg-[var(--brand)] text-[var(--brand-foreground)] text-xs font-semibold">
            {user.email?.charAt(0).toUpperCase() || (
              <UserIcon className="w-4 h-4" />
            )}
          </AvatarFallback>
        </Avatar>
        <ChevronDown
          className={`h-4 w-4 text-muted-foreground transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-border bg-card py-2 text-card-foreground shadow-xl">
          <div className="border-b border-border px-4 py-3">
            <p className="truncate text-sm font-semibold text-foreground">
              {user.user_metadata.full_name || user.email}
            </p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground">
              {isSyncing ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin text-[var(--chart-2)]" />
                  <span>Syncing changes…</span>
                </>
              ) : hasError ? (
                <>
                  <CloudOff className="h-3 w-3 text-destructive" />
                  <span className="text-destructive">Sync issue — retrying</span>
                </>
              ) : (
                <>
                  <Cloud className="h-3 w-3 text-[var(--chart-3)]" />
                  <span>Synced to Google account</span>
                </>
              )}
            </div>
          </div>

          <div className="py-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                openOnboardingQuestsPanel();
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-secondary">
              <Trophy className="h-4 w-4 text-[var(--brand)]" />
              <span>Learning Quests &amp; XP</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
