"use client";

import { useEffect, useState } from "react";
import { Clock, RefreshCw, CheckCircle2 } from "lucide-react";

import {
  CLIENT_REQUEST_TYPES,
  DEFAULT_CLIENT_REQUEST_TYPE,
  getClientRequestTypeLabel,
  type TaskCard,
} from "@/types/task";
import {
  buildOpenClientRequestUpdates,
  buildReopenedClientRequestUpdates,
  buildResolvedClientRequestUpdates,
  getClientRequestState,
} from "@/lib/client-requests";

interface ClientRequestStateProps {
  card: TaskCard;
  onUpdateClientRequest: (cardId: string, updates: Partial<TaskCard>) => void;
}

function formatClientResponseStatus(status?: string | null) {
  const statusLabels: Record<string, string> = {
    approval_approved: "Approved",
    approval_changes_requested: "Requested changes",
    text_submitted: "Text submitted",
    decision_submitted: "Decision sent",
    feedback_submitted: "Feedback sent",
    payment_confirmed: "Payment confirmed",
    file_link_submitted: "File link sent",
    submitted: "Submitted",
  };

  return status ? statusLabels[status] || status : "Submitted";
}

function formatClientTime(timestamp?: string | null) {
  if (!timestamp) return "";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export function ClientRequestState({
  card,
  onUpdateClientRequest,
}: ClientRequestStateProps) {
  const [instructions, setInstructions] = useState(
    card.client_request_instructions || ""
  );
  const selectedType = card.client_request_type || DEFAULT_CLIENT_REQUEST_TYPE;
  const requestState = getClientRequestState(card);
  const hasResponse = requestState === "responded" || requestState === "cleared";

  useEffect(() => {
    setInstructions(card.client_request_instructions || "");
  }, [card.id, card.client_request_instructions]);

  const saveInstructions = () => {
    const trimmedInstructions = instructions.trim();
    if (trimmedInstructions !== (card.client_request_instructions || "")) {
      onUpdateClientRequest(card.id, {
        client_request_instructions: trimmedInstructions,
      });
    }
  };

  return (
    <div
      className="mt-3 border-t border-amber-100 pt-3 dark:border-amber-900/40"
      draggable={false}
      onClick={(event) => event.stopPropagation()}
      onMouseDown={(event) => event.stopPropagation()}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-amber-700 dark:text-amber-300">
          <Clock className="h-3 w-3" />
          {requestState === "waiting"
            ? "Waiting on client"
            : requestState === "responded"
              ? "Client replied"
              : "Client request resolved"}
        </span>
        {card.client_visible && (
          <span className="text-[10.5px] font-medium text-amber-700 dark:text-amber-300">
            {getClientRequestTypeLabel(selectedType)}
          </span>
        )}
      </div>

      <div className="grid gap-2">
        <select
          value={selectedType}
          onChange={(event) =>
            onUpdateClientRequest(card.id, {
              ...buildOpenClientRequestUpdates(card),
              client_request_type: event.target.value,
            })
          }
          className="h-8 w-full rounded border border-[#ddd] bg-white px-2 text-xs font-medium text-[#111] outline-none transition-colors focus:border-amber-400 dark:border-[#3a3a3e] dark:bg-[#1f1f1f] dark:text-white"
          aria-label="Client request type">
          {CLIENT_REQUEST_TYPES.map((requestType) => (
            <option key={requestType.value} value={requestType.value}>
              {requestType.label}
            </option>
          ))}
        </select>

        <textarea
          value={instructions}
          onChange={(event) => setInstructions(event.target.value)}
          onBlur={saveInstructions}
          className="min-h-16 w-full resize-none rounded border border-[#ddd] bg-white px-2 py-2 text-xs leading-relaxed text-[#111] outline-none transition-colors placeholder:text-[#999] focus:border-amber-400 dark:border-[#3a3a3e] dark:bg-[#1f1f1f] dark:text-white dark:placeholder:text-[#666]"
          placeholder="Tell the client exactly what you need..."
          maxLength={600}
          aria-label="Client request instructions"
        />
      </div>

      {card.client_requested_at && (
        <p className="mt-2 text-[10.5px] text-[#999]">
          Requested {formatClientTime(card.client_requested_at)}
        </p>
      )}

      {hasResponse && (
        <div className="mt-3 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-100">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 font-semibold">
              {requestState === "cleared" && <CheckCircle2 className="h-3 w-3" />}
              {requestState === "cleared"
                ? "Resolved"
                : formatClientResponseStatus(card.client_response_status)}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {card.client_responded_at && (
                <span className="text-[10.5px] text-emerald-700 dark:text-emerald-300">
                  {formatClientTime(card.client_responded_at)}
                </span>
              )}
              {requestState === "responded" && (
                <button
                  type="button"
                  title="Mark this client response as resolved"
                  onClick={() =>
                    onUpdateClientRequest(
                      card.id,
                      buildResolvedClientRequestUpdates()
                    )
                  }
                  className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-white px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 transition-colors hover:border-emerald-500 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-[#1f1f1f] dark:text-emerald-300 dark:hover:bg-emerald-900/40">
                  <CheckCircle2 className="h-2.5 w-2.5" />
                  Resolve
                </button>
              )}
              <button
                type="button"
                title="Clear response and re-open this request"
                onClick={() =>
                  onUpdateClientRequest(
                    card.id,
                    buildReopenedClientRequestUpdates(card)
                  )
                }
                className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-white px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 transition-colors hover:border-emerald-500 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-[#1f1f1f] dark:text-emerald-300 dark:hover:bg-emerald-900/40">
                <RefreshCw className="h-2.5 w-2.5" />
                Re-open
              </button>
            </div>
          </div>
          {card.client_response && (
            <p className="whitespace-pre-wrap leading-relaxed">
              {card.client_response}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
