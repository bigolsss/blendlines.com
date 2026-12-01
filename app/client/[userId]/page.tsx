"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  LinkIcon,
  Loader2,
  MessageSquare,
  Send,
  Star,
  Upload,
  Lock,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  DEFAULT_CLIENT_REQUEST_TYPE,
  getClientRequestTypeLabel,
} from "@/types/task";
import { PAID_FEATURES } from "@/lib/features";
import { createClient } from "@/lib/supabase/client";

interface ClientTask {
  id: string;
  content: string;
  status_column: "tasks" | "waiting" | "doing" | "done";
  tag: string | null;
  waiting_on_client?: boolean;
  needs_client_input?: boolean;
  client_request_type?: string | null;
  client_request_instructions?: string | null;
  client_response?: string | null;
  client_response_status?: string | null;
  client_responded_at?: string | null;
  client_requested_at?: string | null;
  google_drive_links?: string[] | null;
  due_date?: string | null;
  is_milestone?: boolean | null;
  updated_at: string;
}

interface GroupedTasks {
  completed: ClientTask[];
  inProgress: ClientTask[];
  waitingOnClient: ClientTask[];
  nextUp: ClientTask[];
}

interface ClientBranding {
  title: string | null;
  logoUrl: string | null;
  accentColor: string | null;
  intro: string | null;
  contactUrl: string | null;
}

interface ClientPageData {
  tasks: ClientTask[];
  lastUpdated: string | null;
  grouped: GroupedTasks;
  tagName: string;
  tagLabel?: string | null;
  branding: ClientBranding | null;
}

const TAG_LABELS: Record<string, string> = {
  personal: "Personal",
  job1: "Job 1",
  job2: "Job 2",
  job3: "Job 3",
  other: "Other",
};

function taskNeedsClientInput(task: ClientTask) {
  return task.needs_client_input || task.waiting_on_client || false;
}

function groupClientTasks(tasks: ClientTask[]): GroupedTasks {
  const waitingOnClient = tasks.filter(taskNeedsClientInput);

  return {
    completed: tasks.filter(
      (task) => task.status_column === "done" && !taskNeedsClientInput(task)
    ),
    inProgress: tasks.filter(
      (task) =>
        (task.status_column === "waiting" || task.status_column === "doing") &&
        !taskNeedsClientInput(task)
    ),
    waitingOnClient,
    nextUp: tasks.filter(
      (task) => task.status_column === "tasks" && !taskNeedsClientInput(task)
    ),
  };
}

function formatLastUpdated(dateString: string | null) {
  if (!dateString) return null;

  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)} minutes ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} hours ago`;
  return `${Math.floor(diff / 86400000)} days ago`;
}

function formatSubmittedAt(dateString?: string | null) {
  if (!dateString) return "";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dateString));
}

function getTagName(tag: string | null, tagLabel?: string | null) {
  if (tagLabel) return tagLabel;
  return tag ? TAG_LABELS[tag] || tag : "All Projects";
}

function responseStatusLabel(status?: string | null) {
  const labels: Record<string, string> = {
    approval_approved: "Approved",
    approval_changes_requested: "Requested changes",
    text_submitted: "Text submitted",
    decision_submitted: "Decision sent",
    feedback_submitted: "Feedback submitted",
    payment_confirmed: "Payment confirmed",
    file_link_submitted: "File link submitted",
    submitted: "Submitted",
  };

  return status ? labels[status] || status : "Response submitted";
}

function defaultStatusForRequestType(requestType: string) {
  switch (requestType) {
    case "approval":
      return "approval_approved";
    case "text_content":
      return "text_submitted";
    case "decision":
      return "decision_submitted";
    case "payment_confirmation":
      return "payment_confirmed";
    case "file_upload":
      return "file_link_submitted";
    case "general_feedback":
    default:
      return "feedback_submitted";
  }
}

function requestRequiresText(requestType: string) {
  return ["text_content", "decision", "general_feedback", "file_upload"].includes(
    requestType
  );
}

function responsePlaceholder(requestType: string) {
  switch (requestType) {
    case "file_upload":
      return "Paste a file link here...";
    case "text_content":
      return "Write or paste the requested content here...";
    case "decision":
      return "Write your decision here...";
    case "payment_confirmation":
      return "Add a note if useful...";
    case "approval":
      return "Optional comment...";
    case "general_feedback":
    default:
      return "Leave your feedback here...";
  }
}

function submitButtonLabel(requestType: string, approvalStatus: string) {
  if (requestType === "approval") {
    return approvalStatus === "approval_approved"
      ? "Submit approval"
      : "Request changes";
  }

  if (requestType === "payment_confirmation") {
    return "Confirm payment sent";
  }

  if (requestType === "file_upload") {
    return "Submit file link";
  }

  return "Submit response";
}

export default function ClientPage() {
  const params = useParams<{
    shareToken?: string | string[];
    userId?: string | string[];
  }>();
  const shareToken = useMemo(() => {
    const param = params?.shareToken ?? params?.userId;
    return Array.isArray(param) ? param[0] : param;
  }, [params]);

  const [data, setData] = useState<ClientPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // PIN protection (PAID_FEATURES.PASSWORD_PROTECTION)
  const [pinRequired, setPinRequired] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const pinRef = useRef<string>("");

  const fetchData = useCallback(async (pin?: string) => {
    if (!shareToken) return;

    try {
      const url = new URL(window.location.href);
      const tag = url.searchParams.get("tag");
      const effectivePin = pin ?? pinRef.current;
      const query = new URLSearchParams();
      if (tag) query.set("tag", tag);
      if (effectivePin) query.set("pin", effectivePin);
      const qs = query.toString();
      const response = await fetch(`/api/client/${shareToken}${qs ? `?${qs}` : ""}`);

      if (response.status === 401) {
        const json = await response.json().catch(() => ({}));
        if (json.pinRequired) {
          setPinRequired(true);
          setLoading(false);
          return;
        }
      }

      if (!response.ok) {
        throw new Error("Failed to load tasks");
      }

      const result = await response.json();
      setPinRequired(false);
      setPinError(null);
      setData({
        ...result,
        grouped: groupClientTasks(result.tasks || []),
      });
      setLoading(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load client page"
      );
      setLoading(false);
    }
  }, [shareToken]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handlePinSubmit = () => {
    if (!pinInput.trim()) {
      setPinError("Please enter the PIN.");
      return;
    }
    pinRef.current = pinInput.trim();
    setLoading(true);
    setPinError(null);
    fetchData(pinInput.trim()).then(() => {
      // If still pinRequired after fetch, PIN was wrong
      if (pinRequired) setPinError("Incorrect PIN. Please try again.");
    });
  };

  const handleResponseSubmitted = (
    taskId: string,
    taskUpdates: Partial<ClientTask>
  ) => {
    setData((currentData) => {
      if (!currentData) return currentData;

      const tasks = currentData.tasks.map((task) =>
        task.id === taskId ? { ...task, ...taskUpdates } : task
      );

      return {
        ...currentData,
        tasks,
        grouped: groupClientTasks(tasks),
        lastUpdated:
          taskUpdates.client_responded_at || currentData.lastUpdated || null,
      };
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#999]" />
          <p className="text-sm text-[#999]">Loading client updates...</p>
        </div>
      </div>
    );
  }

  // PIN prompt screen (PAID_FEATURES.PASSWORD_PROTECTION)
  if (PAID_FEATURES.PASSWORD_PROTECTION && pinRequired && !loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-4">
        <div className="w-full max-w-sm rounded-lg border border-[#e5e5e5] bg-white p-8 shadow-sm dark:border-[#333] dark:bg-[#1f1f1f]">
          <div className="mb-6 flex flex-col items-center gap-2">
            <Lock className="h-8 w-8 text-[#999]" />
            <h1 className="text-xl font-bold text-[#111] dark:text-[#fff]">Protected Page</h1>
            <p className="text-center text-sm text-[#999]">Enter the PIN to view this client page.</p>
          </div>
          <div className="space-y-3">
            <input
              type="text"
              inputMode="numeric"
              maxLength={8}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && handlePinSubmit()}
              placeholder="Enter PIN..."
              autoFocus
              className="w-full rounded border border-[#ddd] bg-white px-4 py-2.5 text-center text-lg font-mono tracking-widest outline-none focus:border-[#111] dark:border-[#333] dark:bg-[#1f1f1f] dark:text-white dark:focus:border-[#fff]"
            />
            {pinError && (
              <p className="flex items-center gap-1.5 text-sm text-red-600 dark:text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {pinError}
              </p>
            )}
            <button
              type="button"
              onClick={handlePinSubmit}
              className="w-full rounded bg-[#111] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#222] dark:bg-white dark:text-[#111] dark:hover:bg-[#f0f0f0]">
              Unlock
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (error || !shareToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-4">
        <div className="text-center">
          <h1 className="text-xl font-bold text-[#111] dark:text-[#fff] mb-2">
            Oops! Something went wrong.
          </h1>
          <p className="text-sm text-[#999]">{error || "Missing client link."}</p>
          <p className="text-sm text-[#999] mt-2">
            Please contact the project owner for an updated link.
          </p>
        </div>
      </div>
    );
  }

  const hasTasks = data && data.tasks && data.tasks.length > 0;
  const requestTasks = data?.grouped.waitingOnClient || [];
  const openRequestCount = requestTasks.filter(
    (task) => !task.client_responded_at
  ).length;
  const lastUpdatedText = formatLastUpdated(data?.lastUpdated || null);
  const displayName =
    (PAID_FEATURES.CUSTOM_BRANDING && data?.branding?.title) ||
    (data ? getTagName(data.tagName, data.tagLabel) : "Client Updates");
  const accentColor =
    PAID_FEATURES.CUSTOM_BRANDING && data?.branding?.accentColor
      ? data.branding.accentColor
      : null;

  return (
    <div className="min-h-screen bg-surface">
      {accentColor && (
        <div className="h-1 w-full" style={{ background: accentColor }} />
      )}
      <header className="border-b border-[#f0f0f0] dark:border-[#252525] bg-[#fff] dark:bg-[#1f1f1f]">
        <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              {PAID_FEATURES.CUSTOM_BRANDING && data?.branding?.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.branding.logoUrl}
                  alt="Logo"
                  className="h-10 w-auto object-contain"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              )}
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#111] dark:text-[#fff]">
                  {displayName}
                </h1>
                {lastUpdatedText && (
                  <p className="text-sm text-[#999] mt-1">
                    Last updated {lastUpdatedText}
                  </p>
                )}
                {PAID_FEATURES.CUSTOM_BRANDING && data?.branding?.intro && (
                  <p className="text-sm text-[#666] dark:text-[#999] mt-2 max-w-md">
                    {data.branding.intro}
                  </p>
                )}
              </div>
            </div>
            <div className="text-left sm:text-right">
              {PAID_FEATURES.CUSTOM_BRANDING && data?.branding?.contactUrl && (
                <a
                  href={data.branding.contactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-sm font-medium px-4 py-2 rounded-md bg-[#111] text-white dark:bg-[#fff] dark:text-[#111] hover:opacity-90 transition-opacity mb-2"
                >
                  Contact
                </a>
              )}
              <Link
                href="/"
                className="block text-sm text-[#999] hover:text-[#111] dark:text-[#999] dark:hover:text-[#fff] transition-colors"
              >
                Back to BlendLines
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 sm:px-6">
        {!hasTasks ? (
          <div className="text-center py-16">
            <div className="flex flex-col items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-[#f5f5f5] dark:bg-[#1f1f1f] flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-[#ccc]" />
              </div>
              <h2 className="text-xl font-semibold text-[#111] dark:text-[#fff]">
                No client-visible updates yet.
              </h2>
              <p className="text-sm text-[#999] max-w-md mx-auto">
                The project owner hasn't marked any tasks for client viewing yet.
                Check back later.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <section aria-labelledby="client-actions-heading">
              <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2
                    id="client-actions-heading"
                    className="text-lg font-bold text-[#111] dark:text-[#fff] flex items-center gap-2"
                  >
                    <Clock className="h-5 w-5 text-amber-500" />
                    Waiting on You
                  </h2>
                  <p className="text-sm text-[#999]">
                    {openRequestCount > 0
                      ? `${openRequestCount} action${
                          openRequestCount === 1 ? "" : "s"
                        } requested`
                      : "No client actions needed right now."}
                  </p>
                </div>
              </div>

              {requestTasks.length > 0 ? (
                <div className="grid gap-4">
                  {requestTasks.map((task) => (
                    <ClientRequestCard
                      key={task.id}
                      task={task}
                      shareToken={shareToken}
                      pin={pinRef.current}
                      onSubmitted={handleResponseSubmitted}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-[#ddd] bg-[#fff] px-4 py-5 text-sm text-[#777] dark:border-[#333] dark:bg-[#1f1f1f] dark:text-[#999]">
                  No client actions needed right now.
                </div>
              )}
            </section>

            {data?.grouped.completed && data.grouped.completed.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-[#111] dark:text-[#fff] mb-4 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  Completed
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  { data.grouped.completed.map((task) => (
                    <TaskItem key={task.id} task={task} tagLabel={data.tagLabel} />
                  ))}
                </div>
              </section>
            )}

            {data?.grouped.inProgress && data.grouped.inProgress.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-[#111] dark:text-[#fff] mb-4 flex items-center gap-2">
                  <Loader2 className="h-5 w-5 text-blue-500" />
                  In Progress
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {data.grouped.inProgress.map((task) => (
                    <TaskItem key={task.id} task={task} tagLabel={data.tagLabel} />
                  ))}
                </div>
              </section>
            )}

            {data?.grouped.nextUp && data.grouped.nextUp.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-[#111] dark:text-[#fff] mb-4 flex items-center gap-2">
                  <div className="h-5 w-5 rounded-full border-2 border-dashed border-[#ccc]" />
                  Next Up
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {data.grouped.nextUp.map((task) => (
                    <TaskItem key={task.id} task={task} tagLabel={data.tagLabel} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <footer className="mt-12 border-t border-[#f0f0f0] dark:border-[#252525] bg-[#fff] dark:bg-[#1f1f1f]">
        <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <p className="text-sm font-semibold text-[#111] dark:text-[#fff]">
                Made with BlendLines
              </p>
              <p className="text-sm text-[#999]">
                Need a custom workflow tool?
              </p>
            </div>
            <a
              href="https://olliemicek.com/#contact?utm_source=blendlines&utm_page=client"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-sm font-medium bg-[#111] text-[#fff] hover:bg-[#222] rounded transition-colors dark:bg-[#fff] dark:text-[#111] dark:hover:bg-[#f0f0f0]"
            >
              Get in touch
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function ClientRequestCard({
  task,
  shareToken,
  pin,
  onSubmitted,
}: {
  task: ClientTask;
  shareToken: string;
  pin: string;
  onSubmitted: (taskId: string, updates: Partial<ClientTask>) => void;
}) {
  const requestType = task.client_request_type || DEFAULT_CLIENT_REQUEST_TYPE;
  const hasSubmitted = Boolean(task.client_responded_at);
  const [approvalStatus, setApprovalStatus] = useState("approval_approved");
  const [draftResponse, setDraftResponse] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // File upload state (PAID_FEATURES.FILE_UPLOADS)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    if (!PAID_FEATURES.FILE_UPLOADS) return;
    setUploadError(null);
    setUploadProgress(0);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "bin";
      const path = `${shareToken}/${task.id}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("client-uploads")
        .upload(path, file, { upsert: true });
      if (error) throw error;
      const { data: urlData } = supabase.storage
        .from("client-uploads")
        .getPublicUrl(path);
      setDraftResponse(urlData.publicUrl);
      setUploadProgress(100);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
      setUploadProgress(null);
    }
  };

  const responseIcon =
    requestType === "payment_confirmation" ? (
      <CreditCard className="h-4 w-4" />
    ) : requestType === "file_upload" ? (
      <LinkIcon className="h-4 w-4" />
    ) : requestType === "approval" ? (
      <Check className="h-4 w-4" />
    ) : (
      <MessageSquare className="h-4 w-4" />
    );

  const handleSubmit = async () => {
    if (hasSubmitted || submitting) return;

    const trimmedResponse = draftResponse.trim();
    if (requestRequiresText(requestType) && !trimmedResponse) {
      setSubmitError(
        requestType === "file_upload"
          ? "Paste a file link before submitting."
          : "Write a response before submitting."
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    const responseStatus =
      requestType === "approval"
        ? approvalStatus
        : defaultStatusForRequestType(requestType);

    try {
      const response = await fetch(`/api/client/${shareToken}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          taskId: task.id,
          response: trimmedResponse,
          responseStatus,
          pin,
        }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || "Failed to submit response");
      }

      onSubmitted(task.id, {
        ...result.task,
        client_response: result.task?.client_response ?? trimmedResponse,
        client_response_status:
          result.task?.client_response_status ?? responseStatus,
        client_responded_at:
          result.task?.client_responded_at ?? new Date().toISOString(),
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to submit response"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-lg border border-amber-200 bg-[#fffaf0] p-4 shadow-sm dark:border-amber-900/50 dark:bg-amber-950/20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
              {responseIcon}
              {getClientRequestTypeLabel(requestType)}
            </span>
            {hasSubmitted && (
              <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                Response submitted
              </span>
            )}
          </div>
          <h3 className="text-base font-semibold leading-snug text-[#111] dark:text-[#fff]">
            {task.content}
          </h3>
          {task.client_request_instructions ? (
            <p className="mt-2 text-sm leading-relaxed text-[#555] dark:text-[#d4d4d8]">
              {task.client_request_instructions}
            </p>
          ) : (
            <p className="mt-2 text-sm text-[#777] dark:text-[#999]">
              No extra instructions were added.
            </p>
          )}
        </div>
      </div>

      {hasSubmitted ? (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-white px-3 py-3 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-[#1f1f1f] dark:text-emerald-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold">
              {responseStatusLabel(task.client_response_status)}
            </span>
            {task.client_responded_at && (
              <span className="text-xs text-emerald-700 dark:text-emerald-300">
                {formatSubmittedAt(task.client_responded_at)}
              </span>
            )}
          </div>
          {task.client_response && (
            <p className="mt-2 whitespace-pre-wrap leading-relaxed">
              {task.client_response}
            </p>
          )}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {requestType === "approval" && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setApprovalStatus("approval_approved")}
                className={`h-10 rounded border px-3 text-sm font-semibold transition-colors ${
                  approvalStatus === "approval_approved"
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                    : "border-[#ddd] bg-white text-[#555] hover:border-[#aaa] dark:border-[#333] dark:bg-[#1f1f1f] dark:text-[#ddd]"
                }`}
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => setApprovalStatus("approval_changes_requested")}
                className={`h-10 rounded border px-3 text-sm font-semibold transition-colors ${
                  approvalStatus === "approval_changes_requested"
                    ? "border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                    : "border-[#ddd] bg-white text-[#555] hover:border-[#aaa] dark:border-[#333] dark:bg-[#1f1f1f] dark:text-[#ddd]"
                }`}
              >
                Request changes
              </button>
            </div>
          )}

          {PAID_FEATURES.FILE_UPLOADS && requestType === "file_upload" ? (
            <label className="block">
              <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#777] dark:text-[#999]">
                <Upload className="h-3.5 w-3.5" />
                Upload file
              </span>
              <div className="rounded border border-dashed border-[#ddd] bg-white p-4 text-center dark:border-[#333] dark:bg-[#1f1f1f]">
                <input
                  type="file"
                  className="hidden"
                  id={`file-upload-${task.id}`}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                />
                <label
                  htmlFor={`file-upload-${task.id}`}
                  className="cursor-pointer text-sm text-[#555] dark:text-[#aaa]">
                  {uploadProgress === 100 ? (
                    <span className="text-emerald-600">File uploaded</span>
                  ) : uploadProgress !== null ? (
                    <span>Uploading…</span>
                  ) : (
                    <span>Click to choose a file <span className="text-[#999]">(max 10 MB)</span></span>
                  )}
                </label>
                {uploadError && (
                  <p className="mt-2 text-xs text-red-600">{uploadError}</p>
                )}
                {draftResponse && uploadProgress === 100 && (
                  <p className="mt-2 truncate text-xs text-[#999]">{draftResponse}</p>
                )}
              </div>
            </label>
          ) : (
            <label className="block">
              <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#777] dark:text-[#999]">
                {requestType === "file_upload" ? (
                  <LinkIcon className="h-3.5 w-3.5" />
                ) : (
                  <FileText className="h-3.5 w-3.5" />
                )}
                {requestType === "file_upload" ? "File link" : "Response"}
              </span>
              <textarea
                value={draftResponse}
                onChange={(event) => setDraftResponse(event.target.value)}
                placeholder={responsePlaceholder(requestType)}
                className="min-h-24 w-full resize-none rounded border border-[#ddd] bg-white px-3 py-2 text-sm leading-relaxed text-[#111] outline-none transition-colors placeholder:text-[#999] focus:border-amber-500 focus:ring-2 focus:ring-amber-200 dark:border-[#333] dark:bg-[#1f1f1f] dark:text-white dark:focus:ring-amber-900/50"
                maxLength={5000}
              />
            </label>
          )}

          {submitError && (
            <div className="flex items-start gap-2 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded bg-[#111] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#222] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-[#111] dark:hover:bg-[#f0f0f0] sm:w-auto"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {submitting
              ? "Submitting..."
              : submitButtonLabel(requestType, approvalStatus)}
          </button>
        </div>
      )}

    </div>
  );
}

function TaskItem({ task, tagLabel }: { task: ClientTask; tagLabel?: string | null }) {
  return (
    <div className="p-4 border border-[#e5e5e5] dark:border-[#3a3a3e] rounded-lg bg-[#fff] dark:bg-[#1f1f1f]">
      <p className="text-sm text-[#111] dark:text-[#fff] leading-relaxed">
        {task.content}
      </p>
      <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-[#999]">
        {task.tag && (
          <span className="px-2 py-1 rounded-full bg-[#f5f5f5] dark:bg-[#2a2a2a] text-[#999]">
            {getTagName(task.tag, tagLabel)}
          </span>
        )}
        {task.is_milestone && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50">
            <Star className="w-3 h-3" />
            Milestone
          </span>
        )}
        {task.due_date && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f5f5f5] dark:bg-[#2a2a2a] text-[#777] dark:text-[#aaa]">
            <Calendar className="w-3 h-3" />
            {new Date(task.due_date).toLocaleDateString()}
          </span>
        )}
      </div>
      {task.google_drive_links && task.google_drive_links.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {task.google_drive_links.map((link, idx) => (
            <a
              key={idx}
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              <FileText className="w-3 h-3" />
              <span className="truncate max-w-[160px]">
                {link.replace(/https?:\/\/(docs|sheets|drive)\.google\.com\/\w+\/\w+\/([^/]+).*/, "$1")}
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
