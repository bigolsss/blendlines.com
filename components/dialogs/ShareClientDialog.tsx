import { useState } from "react";
import { Share2, Check, Copy, Palette, Lock, RefreshCw, Loader2, AlertCircle, FileText, CopyCheck, Mail, Cloud } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { TaskCard } from "@/types/task";
import { PAID_FEATURES } from "@/lib/features";

function generateWeeklyUpdate(tasks: TaskCard[], tagConfig: TagConfigMap): string {
  const completed = tasks.filter(t => t.status_column === "done" && t.client_visible);
  const inProgress = tasks.filter(t => (t.status_column === "doing" || t.status_column === "waiting") && t.client_visible && !t.needs_client_input);
  const waitingOnClient = tasks.filter(t => t.needs_client_input && t.client_visible && !t.client_responded_at);
  const nextUp = tasks.filter(t => t.status_column === "tasks" && t.client_visible);

  const formatDate = () => {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric' };
    return now.toLocaleDateString('en-US', options);
  };

  let update = `📋 WEEKLY PROJECT UPDATE - ${formatDate()}\n\n`;

  if (completed.length > 0) {
    update += `✅ COMPLETED THIS WEEK\n`;
    completed.forEach(task => {
      const tag = task.tag ? tagConfig[task.tag]?.label : '';
      update += `• ${task.content}${tag ? ` [${tag}]` : ''}\n`;
    });
    update += `\n`;
  }

  if (inProgress.length > 0) {
    update += `🔄 CURRENTLY WORKING ON\n`;
    inProgress.forEach(task => {
      const tag = task.tag ? tagConfig[task.tag]?.label : '';
      update += `• ${task.content}${tag ? ` [${tag}]` : ''}\n`;
    });
    update += `\n`;
  }

  if (waitingOnClient.length > 0) {
    update += `⏳ WAITING ON YOU\n`;
    waitingOnClient.forEach(task => {
      const tag = task.tag ? tagConfig[task.tag]?.label : '';
      const requestType = task.client_request_type ? ` (${task.client_request_type})` : '';
      update += `• ${task.content}${tag ? ` [${tag}]` : ''}${requestType}\n`;
      if (task.client_request_instructions) {
        update += `  → ${task.client_request_instructions}\n`;
      }
    });
    update += `\n`;
  }

  if (nextUp.length > 0) {
    update += `📝 NEXT UP\n`;
    nextUp.forEach(task => {
      const tag = task.tag ? tagConfig[task.tag]?.label : '';
      update += `• ${task.content}${tag ? ` [${tag}]` : ''}\n`;
    });
    update += `\n`;
  }

  update += `---\nSent via BlendLines`;

  return update;
}

interface TagConfigMap {
  [key: string]: {
    label: string;
    color: string;
    textColor: string;
    bgColor: string;
  };
}

interface ShareClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tagConfig: TagConfigMap;
  optimisticCards: TaskCard[];
  userId?: string;
  clientSettings: {
    clientPageTitle: string;
    clientPageLogoUrl: string;
    clientPageAccentColor: string;
    clientPagePin: string;
    clientPageIntro: string;
    clientPageContactUrl: string;
  };
  onUpdateClientSetting: (key: 'clientPageTitle' | 'clientPageLogoUrl' | 'clientPageAccentColor' | 'clientPagePin' | 'clientPageIntro' | 'clientPageContactUrl', value: string) => void;
  onSaveTagColor: (tagKey: string, color: string) => void;
  onSignInWithGoogle?: () => Promise<void> | void;
}

export function ShareClientDialog({
  open,
  onOpenChange,
  tagConfig,
  optimisticCards,
  userId,
  clientSettings,
  onUpdateClientSetting,
  onSaveTagColor,
  onSignInWithGoogle,
}: ShareClientDialogProps) {
  const [copiedTag, setCopiedTag] = useState<string | null>(null);
  const [loadingTag, setLoadingTag] = useState<string | null>(null);
  const [resettingTag, setResettingTag] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [showWeeklyUpdate, setShowWeeklyUpdate] = useState(false);
  const [weeklyUpdateCopied, setWeeklyUpdateCopied] = useState(false);

  const weeklyUpdate = generateWeeklyUpdate(optimisticCards, tagConfig);

  const handleCopyWeeklyUpdate = async () => {
    try {
      await navigator.clipboard.writeText(weeklyUpdate);
      setWeeklyUpdateCopied(true);
      setTimeout(() => setWeeklyUpdateCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy weekly update:", err);
    }
  };

  const handleEmailWeeklyUpdate = () => {
    const subject = encodeURIComponent("Weekly Project Update");
    const body = encodeURIComponent(weeklyUpdate);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const handleCopyShareUrl = async (tagKey: string) => {
    if (!userId) return;

    try {
      setLoadingTag(tagKey);
      setShareError(null);
      const response = await fetch("/api/client-shares", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tag: tagKey }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.shareUrl) {
        throw new Error(result.error || "Failed to create share link");
      }

      const shareUrl = result.shareUrl as string;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedTag(tagKey);
      if (typeof window !== "undefined" && window.markOnboardingComplete) {
        window.markOnboardingComplete("share_client_update");
      }
      setTimeout(() => setCopiedTag(null), 2000);
    } catch (error) {
      console.error("Failed to copy share URL:", error);
      setShareError(
        error instanceof Error ? error.message : "Failed to copy share link"
      );
    } finally {
      setLoadingTag(null);
    }
  };

  const handleResetShareUrl = async (tagKey: string) => {
    if (!userId) return;

    try {
      setResettingTag(tagKey);
      setShareError(null);
      const response = await fetch("/api/client-shares", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tag: tagKey }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || "Failed to reset share link");
      }
    } catch (error) {
      console.error("Failed to reset share URL:", error);
      setShareError(
        error instanceof Error ? error.message : "Failed to reset share link"
      );
    } finally {
      setResettingTag(null);
    }
  };

  const saveBrandingSettings = async () => {
    try {
      await fetch('/api/user-preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branding: {
            clientPageTitle: clientSettings.clientPageTitle,
            clientPageLogoUrl: clientSettings.clientPageLogoUrl,
            clientPageAccentColor: clientSettings.clientPageAccentColor,
            clientPageIntro: clientSettings.clientPageIntro,
            clientPageContactUrl: clientSettings.clientPageContactUrl,
          },
        }),
      });
    } catch (err) {
      console.error('Failed to save branding settings:', err);
    }
  };

  const savePinSetting = async (pin: string) => {
    try {
      await fetch('/api/user-preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
    } catch (err) {
      console.error('Failed to save PIN:', err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share Client Update
          </DialogTitle>
          <DialogDescription>
            Share a read-only client page for your tasks. Only tasks marked &ldquo;Client Visible&rdquo; will appear on the public page.
          </DialogDescription>
        </DialogHeader>

        {!userId && (
          <div className="flex flex-col gap-3 rounded-xl border border-amber-500/35 bg-amber-50/80 p-3.5 text-sm dark:border-amber-500/30 dark:bg-amber-950/25 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <Cloud className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="font-semibold text-foreground">
                  Sign in with Google to create live client links
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  You can still copy the weekly text update below in guest mode.
                </p>
              </div>
            </div>
            {onSignInWithGoogle && (
              <Button
                type="button"
                size="sm"
                onClick={() => void onSignInWithGoogle()}
                className="shrink-0 bg-foreground text-background hover:opacity-90">
                Continue with Google
              </Button>
            )}
          </div>
        )}
        
        {/* Weekly Update Generator */}
        <div className="border rounded-lg bg-muted/30 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Weekly Update</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowWeeklyUpdate(!showWeeklyUpdate)}
            >
              {showWeeklyUpdate ? "Hide" : "Generate"}
            </Button>
          </div>
          
          {showWeeklyUpdate && (
            <>
              <pre className="text-xs bg-background p-3 rounded border overflow-auto max-h-48 whitespace-pre-wrap font-mono">
                {weeklyUpdate}
              </pre>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={weeklyUpdateCopied ? "outline" : "default"}
                  onClick={handleCopyWeeklyUpdate}
                  className="flex-1"
                >
                  {weeklyUpdateCopied ? (
                    <><CopyCheck className="w-4 h-4 mr-1" /> Copied</>
                  ) : (
                    <><Copy className="w-4 h-4 mr-1" /> Copy</>
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleEmailWeeklyUpdate}
                  className="flex-1"
                >
                  <Mail className="w-4 h-4 mr-1" /> Email
                </Button>
              </div>
            </>
          )}
        </div>

        <div className="space-y-3">
          {shareError && (
            <div className="flex items-start gap-2 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{shareError}</span>
            </div>
          )}
          {Object.entries(tagConfig).map(([tagKey, config]) => (
            <div key={tagKey} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3 transition-colors hover:bg-secondary/50">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ background: config.color }}
                />
                <div className="min-w-0">
                  <div className="truncate font-medium text-foreground">{config.label}</div>
                  <div className="text-xs text-muted-foreground">
                    {optimisticCards.filter((t) => t.tag === tagKey && t.client_visible).length} tasks visible
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  onClick={() => handleResetShareUrl(tagKey)}
                  variant="outline"
                  size="icon"
                  disabled={!userId || resettingTag === tagKey}
                  title="Reset this client link"
                  aria-label={`Reset ${config.label} client link`}>
                  {resettingTag === tagKey ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  type="button"
                  onClick={() => handleCopyShareUrl(tagKey)}
                  className="min-w-[116px]"
                  disabled={!userId || loadingTag === tagKey}
                  variant={copiedTag === tagKey ? "outline" : "default"}>
                  {loadingTag === tagKey ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : copiedTag === tagKey ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Link
                    </>
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3 border-t border-border pt-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Palette className="h-4 w-4 text-muted-foreground" />
            Tag Colors
          </h3>
          {tagConfig && Object.entries(tagConfig).map(([tagKey, config]) => (
            <label key={tagKey} className="flex items-center gap-3">
              <span className="w-24 truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {config.label}
              </span>
              <input
                type="color"
                value={config.color}
                onChange={(e) => onSaveTagColor(tagKey, e.target.value)}
                className="h-8 w-14 cursor-pointer rounded border border-border p-0.5"
              />
              <span className="text-xs text-muted-foreground">{config.color}</span>
            </label>
          ))}
        </div>

        {PAID_FEATURES.CUSTOM_BRANDING && (
          <div className="border-t pt-4 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Palette className="h-4 w-4 text-[#999]" />
              Client Page Branding
            </h3>
            <label className="block">
              <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#999]">Page Title</span>
              <input
                type="text"
                value={clientSettings.clientPageTitle}
                onChange={(e) => {
                  onUpdateClientSetting('clientPageTitle', e.target.value);
                }}
                onBlur={saveBrandingSettings}
                placeholder="Your business name..."
                maxLength={100}
                className="w-full rounded border border-[#ddd] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#111] dark:border-[#333] dark:bg-[#1f1f1f] dark:focus:border-[#fff]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#999]">Logo URL</span>
              <input
                type="url"
                value={clientSettings.clientPageLogoUrl}
                onChange={(e) => {
                  onUpdateClientSetting('clientPageLogoUrl', e.target.value);
                }}
                onBlur={saveBrandingSettings}
                placeholder="https://yoursite.com/logo.png"
                maxLength={500}
                className="w-full rounded border border-[#ddd] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#111] dark:border-[#333] dark:bg-[#1f1f1f] dark:focus:border-[#fff]"
              />
            </label>
            <label className="flex items-center gap-3">
              <span className="text-xs font-medium uppercase tracking-wide text-[#999]">Accent Color</span>
              <input
                type="color"
                value={clientSettings.clientPageAccentColor}
                onChange={(e) => {
                  onUpdateClientSetting('clientPageAccentColor', e.target.value);
                }}
                onBlur={saveBrandingSettings}
                className="h-8 w-14 cursor-pointer rounded border border-[#ddd] p-0.5 dark:border-[#333]"
              />
              <span className="text-xs text-[#999]">{clientSettings.clientPageAccentColor}</span>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#999]">Intro Message</span>
              <textarea
                value={clientSettings.clientPageIntro}
                onChange={(e) => {
                  onUpdateClientSetting('clientPageIntro', e.target.value);
                }}
                onBlur={saveBrandingSettings}
                placeholder="Welcome message for your clients..."
                maxLength={500}
                rows={2}
                className="w-full rounded border border-[#ddd] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#111] dark:border-[#333] dark:bg-[#1f1f1f] dark:focus:border-[#fff] resize-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#999]">Contact Button URL</span>
              <input
                type="url"
                value={clientSettings.clientPageContactUrl}
                onChange={(e) => {
                  onUpdateClientSetting('clientPageContactUrl', e.target.value);
                }}
                onBlur={saveBrandingSettings}
                placeholder="https://calendly.com/your-link or mailto:you@email.com"
                maxLength={500}
                className="w-full rounded border border-[#ddd] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#111] dark:border-[#333] dark:bg-[#1f1f1f] dark:focus:border-[#fff]"
              />
            </label>
          </div>
        )}

        {PAID_FEATURES.PASSWORD_PROTECTION && (
          <div className="border-t pt-4 space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Lock className="h-4 w-4 text-[#999]" />
              Access Control
            </h3>
            <label className="block">
              <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#999]">Client Page PIN</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={8}
                value={clientSettings.clientPagePin}
                onChange={(e) => {
                  onUpdateClientSetting('clientPagePin', e.target.value.replace(/\D/g, ""));
                }}
                onBlur={(e) => savePinSetting(e.target.value.replace(/\D/g, ""))}
                placeholder="Leave blank for no PIN..."
                className="w-full rounded border border-[#ddd] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#111] dark:border-[#333] dark:bg-[#1f1f1f] dark:focus:border-[#fff]"
              />
            </label>
            <p className="text-xs text-[#999]">If set, clients must enter this PIN before viewing the page.</p>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
