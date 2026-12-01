"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Calendar,
  Check,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Plus,
  Sparkles,
  Star,
  Trash2,
  X,
  Link2,
  FileText,
} from "lucide-react";

import { ClientRequestState } from "@/components/board/ClientRequestState";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  type Column,
  type TagConfigMap,
  type TaskCard,
} from "@/types/task";
import { getClientRequestState } from "@/lib/client-requests";
import { buildSubtaskDropUpdates } from "@/lib/task-board";
import { resolveTagColor } from "@/lib/board-theme";

interface TaskCardComponentProps {
  card: TaskCard;
  onUpdate: (id: string, content: string) => void;
  onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent, cardId: string) => void;
  onDragEnd: () => void;
  isDragging: boolean;
  isSelected: boolean;
  onSelect: (taskId: string) => void;
  onCopy: (taskId: string) => void;
  onMoveUp: (taskId: string) => void;
  onMoveDown: (taskId: string) => void;
  onMoveToColumn?: (
    cardId: string,
    targetColumnId: TaskCard["status_column"]
  ) => void;
  column: Column;
  onUpdateTag: (cardId: string, tag: string | null) => void;
  tagConfig: TagConfigMap;
  subtasks: TaskCard[];
  onCardDragOver: (e: React.DragEvent, cardId: string) => void;
  onCardDragLeave: (e: React.DragEvent, cardId: string) => void;
  onDropOnCard: (e: React.DragEvent, cardId: string) => void;
  dragOverCard: string | null;
  onAddSubtask: (parentId: string) => void;
  onAddAiSubtasks: (parentId: string) => void;
  aiLoadingTaskId: string | null;
  onConvertToTask: (cardId: string) => void;
  onToggleCollapse: (cardId: string) => void;
  onArchiveTask: (cardId: string) => void;
  onUnarchiveTask: (cardId: string) => void;
  onToggleClientVisible: (cardId: string) => void;
  onToggleWaitingOnClient: (cardId: string) => void;
  onUpdateClientRequest: (cardId: string, updates: Partial<TaskCard>) => void;
  onAddGoogleDriveLink?: (cardId: string, link: string) => void;
  onToggleMilestone?: (cardId: string) => void;
  onSetDueDate?: (cardId: string, date: string | null) => void;
  showArchivedTasks: boolean;
  draggedCard: string | null;
  optimisticCards: TaskCard[];
}

export function TaskCardComponent({
  card,
  onUpdate,
  onDelete,
  onDragStart,
  onDragEnd,
  isDragging,
  isSelected,
  onSelect,
  onCopy,
  onMoveUp,
  onMoveDown,
  onMoveToColumn,
  column,
  onUpdateTag,
  tagConfig,
  subtasks,
  onCardDragOver,
  onCardDragLeave,
  onDropOnCard,
  dragOverCard,
  onAddSubtask,
  onAddAiSubtasks,
  aiLoadingTaskId,
  onConvertToTask,
  onToggleCollapse,
  onArchiveTask,
  onUnarchiveTask,
  onToggleClientVisible,
  onToggleWaitingOnClient,
  onUpdateClientRequest,
  onAddGoogleDriveLink,
  onToggleMilestone,
  onSetDueDate,
  showArchivedTasks,
  draggedCard,
  optimisticCards,
}: TaskCardComponentProps) {
  const [isEditing, setIsEditing] = useState(
    card.content === "New subtask..." || card.content === "What's on your mind?"
  );
  const [editContent, setEditContent] = useState(card.content);
  const [isTagEditing, setIsTagEditing] = useState(false);
  const [showDriveLinkInput, setShowDriveLinkInput] = useState(false);
  const [driveLinkInput, setDriveLinkInput] = useState("");
  const [showDueDateInput, setShowDueDateInput] = useState(false);
  const [dueDateDraft, setDueDateDraft] = useState(card.due_date || "");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const COLUMN_OPTIONS: Array<{ id: TaskCard["status_column"]; label: string }> = [
    { id: "tasks", label: "To Do" },
    { id: "waiting", label: "In Progress" },
    { id: "doing", label: "Review" },
    { id: "done", label: "Done" },
  ];

  const currentColIdx = COLUMN_OPTIONS.findIndex((c) => c.id === card.status_column);
  const nextColumn =
    currentColIdx >= 0 && currentColIdx < COLUMN_OPTIONS.length - 1
      ? COLUMN_OPTIONS[currentColIdx + 1]
      : null;

  const isValidDriveLink = (url: string) => {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.includes("google.com") && (
        url.includes("drive.google.com") ||
        url.includes("docs.google.com") ||
        url.includes("sheets.google.com")
      );
    } catch {
      return false;
    }
  };

  const handleAddDriveLink = () => {
    if (isValidDriveLink(driveLinkInput) && onAddGoogleDriveLink) {
      onAddGoogleDriveLink(card.id, driveLinkInput.trim());
      setDriveLinkInput("");
      setShowDriveLinkInput(false);
    }
  };

  const columnCards = optimisticCards
    .filter((c) => c.status_column === card.status_column && !c.parentId)
    .sort((a, b) => {
      if (a.position !== undefined && b.position !== undefined) {
        return a.position - b.position;
      }
      return 0;
    });

  const currentIndex = columnCards.findIndex((c) => c.id === card.id);
  const canMoveUp = currentIndex > 0;
  const canMoveDown = currentIndex < columnCards.length - 1;
  const needsClientInput =
    card.needs_client_input || card.waiting_on_client || false;
  const clientRequestState = getClientRequestState(card);
  const hasClientResponse = clientRequestState === "responded" || clientRequestState === "cleared";
  const ClientRequestIcon = hasClientResponse ? MessageSquare : Clock;
  const clientRequestLabel =
    clientRequestState === "cleared"
      ? "Resolved"
      : hasClientResponse
        ? "Replied"
        : "Waiting";
  const clientRequestTitle = hasClientResponse
    ? clientRequestState === "cleared"
      ? "Client response has been resolved"
      : "Client response is shown below"
    : "Waiting on client input";

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    onUpdate(card.id, editContent.trim() || "Empty task");
    setIsEditing(false);
  };

  const handleCancel = () => {
    if (
      card.content === "New subtask..." ||
      card.content === "What's on your mind?"
    ) {
      onDelete(card.id);
    } else {
      setEditContent(card.content);
      setIsEditing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  const getCardAccent = () => resolveTagColor(card.tag, tagConfig);

  return (
    <div className="relative">
      <Card
        data-card-id={card.id}
        draggable={!isEditing}
        onDragStart={(e) => onDragStart(e, card.id)}
        onDragEnd={onDragEnd}
        onDragOver={(e) => onCardDragOver(e, card.id)}
        onDragLeave={(e) => onCardDragLeave(e, card.id)}
        onDrop={(e) => onDropOnCard(e, card.id)}
        onClick={() => onSelect(card.id)}
        className={`
          bg-card border border-border rounded-md p-3 pt-2.5 pb-2 cursor-move transition-all duration-200
          ${isDragging ? "opacity-50" : ""}
          ${isEditing ? "cursor-text" : ""}
          ${card.status_column === "done" && !card.archived ? "opacity-75" : ""}
          ${card.archived ? "bg-secondary/60 border-amber-200/70 opacity-60 dark:border-amber-900/60" : ""}
          ${
            isSelected
              ? "ring-2 ring-[var(--brand)] bg-background/70 dark:bg-background/40"
              : ""
          }
          ${
            dragOverCard === card.id
              ? (() => {
                  if (!draggedCard)
                    return "ring-2 ring-offset-2 ring-[var(--chart-3)] bg-emerald-50/80 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900 shadow-md";

                  const draggedCardData = optimisticCards.find(
                    (c: TaskCard) => c.id === draggedCard
                  );
                  const targetCardData = optimisticCards.find(
                    (c: TaskCard) => c.id === card.id
                  );

                  if (!draggedCardData || !targetCardData)
                    return "ring-2 ring-offset-2 ring-[var(--chart-3)] bg-emerald-50/80 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900 shadow-md";

                  const isInvalidDrop = !buildSubtaskDropUpdates(
                    optimisticCards,
                    draggedCard,
                    card.id
                  );

                  return isInvalidDrop
                    ? "ring-2 ring-offset-2 ring-red-500 bg-red-50/80 dark:bg-red-950/20 border-red-200 dark:border-red-900 shadow-md"
                    : "ring-2 ring-offset-2 ring-[var(--chart-3)] bg-emerald-50/80 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900 shadow-md";
                })()
              : ""
          }
          ${card.parentId ? "ml-4 border-l-2 border-l-border" : ""}
          relative group
        `}
        style={{
          borderLeftWidth: "3px",
          borderLeftColor: getCardAccent(),
          boxShadow: isEditing
            ? "none"
            : isSelected
              ? "0 2px 10px oklch(0 0 0 / 0.05)"
              : "none",
        }}>
        <div className="flex items-start gap-1.5">
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <div
                className="space-y-1.5"
                onClick={(e) => e.stopPropagation()}>
                <textarea
                  ref={textareaRef}
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="w-full resize-none rounded border border-border bg-background/80 p-1.5 text-sm font-medium text-foreground outline-none focus:border-[var(--brand)] placeholder:text-muted-foreground font-archivo"
                  placeholder="What needs doing?"
                  maxLength={200}
                  rows={2}
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] tabular-nums text-muted-foreground">
                    {editContent.length}/200
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90">
                      <Check className="h-3 w-3" />
                      Save
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <p
                onClick={() => {
                  setEditContent(card.content);
                  setIsEditing(true);
                }}
                className="text-sm font-medium text-foreground cursor-text rounded p-0.5 -m-0.5 break-words transition-colors hover:bg-secondary/70 font-archivo">
                {card.content}
              </p>
            )}
          </div>

          <div className="hidden shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 sm:flex">
            {column.id === "done" && !card.parentId && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (card.archived) {
                    onUnarchiveTask(card.id);
                  } else {
                    onArchiveTask(card.id);
                  }
                }}
                className={`flex h-3.5 w-3.5 items-center justify-center rounded transition-colors ${
                  card.archived
                    ? "text-amber-600 hover:bg-amber-50 hover:text-amber-800 dark:hover:bg-amber-950/30"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
                aria-label={card.archived ? "Unarchive task" : "Archive task"}
                title={card.archived ? "Restore from archive" : "Archive task"}>
                {card.archived ? (
                  <ArchiveRestore className="w-3 h-3" />
                ) : (
                  <Archive className="w-3 h-3" />
                )}
              </button>
            )}

            {!card.parentId &&
              (canMoveUp || canMoveDown) &&
              !showArchivedTasks && (
                <div className="flex gap-0.5">
                  {canMoveUp && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveUp(card.id);
                      }}
                      className="flex h-4 w-4 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                      aria-label="Move up"
                      title="Move task up">
                      <ArrowUp className="w-3 h-3" />
                    </button>
                  )}
                  {canMoveDown && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveDown(card.id);
                      }}
                      className="flex h-4 w-4 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                      aria-label="Move down"
                      title="Move task down">
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}

            {!showArchivedTasks && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCopy(card.id);
                  }}
                  className="flex h-4 w-4 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-secondary hover:text-[var(--chart-2)]"
                  aria-label="Copy card"
                  title="Copy task (Ctrl+C)">
                  <Copy className="w-3 h-3" />
                </button>
                <button
                  data-client-visible-toggle="toolbar"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleClientVisible(card.id);
                  }}
                  className="flex h-4 w-4 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-secondary hover:text-[var(--chart-3)]"
                  aria-label={
                    card.client_visible ? "Hide from client" : "Mark as Client Visible"
                  }
                  title={
                    card.client_visible
                      ? "Hide from client"
                      : "Mark as Client Visible - Only tasks marked Client Visible appear on the public update page"
                  }>
                  {card.client_visible ? (
                    <Eye className="w-3 h-3" />
                  ) : (
                    <EyeOff className="w-3 h-3" />
                  )}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(card.id);
                  }}
                  className="flex h-4 w-4 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-secondary hover:text-red-600"
                  aria-label="Delete card"
                  title="Delete task (Ctrl+Del)">
                  <X className="w-3 h-3" />
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            {isTagEditing ? (
              <select
                value={card.tag || ""}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  onUpdateTag(card.id, e.target.value || null);
                  setIsTagEditing(false);
                }}
                onBlur={() => setIsTagEditing(false)}
                className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground font-archivo sm:h-7"
                aria-label="Select task tag"
                autoFocus>
                <option value="">Untagged</option>
                {Object.entries(tagConfig).map(([tagKey, config]) => (
                  <option key={tagKey} value={tagKey}>
                    {config.label}
                  </option>
                ))}
              </select>
            ) : (
              <button
                type="button"
                data-card-tag-trigger="true"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsTagEditing(true);
                }}
                className="inline-flex h-7 items-center gap-1.5 rounded-full border border-border/80 bg-secondary/60 px-2 text-[11px] font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-secondary sm:h-6"
                aria-label={`Change tag (current: ${card.tag ? (tagConfig[card.tag]?.label ?? card.tag) : "Untagged"})`}
                title="Tap to change project tag">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    background: card.tag ? getCardAccent() : "var(--muted-foreground)",
                  }}
                />
                <span className="max-w-[96px] truncate">
                  {card.tag ? (tagConfig[card.tag]?.label ?? card.tag) : "Tag"}
                </span>
              </button>
            )}

            {card.client_visible && (
              <button
                data-client-visible-toggle="footer"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onToggleClientVisible(card.id);
                }}
                className="chip-success inline-flex h-6 items-center gap-1 rounded border px-1.5 text-[10.5px] font-medium transition-colors hover:brightness-95"
                aria-label="Hide from client page"
                title="Visible on the shared client update page">
                <Eye className="h-3 w-3" />
                <span>Visible</span>
              </button>
            )}

            {card.is_milestone && (
            <span className="chip-warning inline-flex h-6 items-center gap-1 rounded border px-1.5 text-[10.5px] font-medium">
                <Star className="h-3 w-3" />
                <span>Milestone</span>
              </span>
            )}

            {card.due_date && (
              <span className={`inline-flex h-6 items-center gap-1 rounded border px-1.5 text-[10.5px] font-medium ${
                new Date(card.due_date) < new Date() && card.status_column !== "done"
                  ? "chip-danger"
                  : "chip-success"
              }`}>
                <Calendar className="h-3 w-3" />
                <span>{new Date(card.due_date).toLocaleDateString()}</span>
              </span>
            )}

            {(needsClientInput || hasClientResponse) && (
              <span
                className={`
                  inline-flex h-6 items-center gap-1 rounded border px-1.5 text-[10.5px] font-medium
                  ${
                    hasClientResponse
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300"
                      : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300"
                  }
                `}
                title={clientRequestTitle}>
                <ClientRequestIcon className="h-3 w-3" />
                <span>{clientRequestLabel}</span>
              </span>
            )}
          </div>

          {subtasks.length > 0 && (
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onToggleCollapse(card.id);
                }}
                className="flex items-center gap-0.5 text-[10.5px] text-muted-foreground transition-colors hover:text-foreground font-archivo"
                title={`${subtasks.length} subtask${
                  subtasks.length !== 1 ? "s" : ""
                }`}>
                <span className="text-[8px]">
                  {card.isCollapsed ? "▶" : "▼"}
                </span>
                <span>{subtasks.length}</span>
              </button>
            </div>
          )}

          {!card.parentId && !isEditing && (
            <div className="ml-auto flex items-center gap-1">
              {nextColumn && onMoveToColumn && !showArchivedTasks && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onMoveToColumn(card.id, nextColumn.id);
                  }}
                  className="inline-flex h-7 items-center gap-0.5 rounded-md border border-border bg-secondary/70 px-2 text-[11px] font-medium text-foreground transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)] md:hidden"
                  aria-label={`Move task to ${nextColumn.label}`}
                  title={`Move to ${nextColumn.label}`}>
                  <span>{nextColumn.label}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
              <button
                type="button"
                data-add-subtask="true"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onAddSubtask(card.id);
                }}
                className="inline-flex h-7 items-center rounded-md px-2 text-[11px] font-medium text-[var(--brand)] transition-colors hover:bg-[var(--brand)]/10 font-archivo sm:h-6 sm:px-1.5"
                title="Add subtask">
                + Sub
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    data-card-options-trigger="true"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:h-6 sm:w-6"
                    aria-label="Task options"
                    title="Task options">
                    <MoreHorizontal className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={6}
                  className="min-w-52 border-border bg-card p-1.5 shadow-xl"
                  onClick={(e) => e.stopPropagation()}>
                  {onMoveToColumn && !showArchivedTasks && (
                    <>
                      <DropdownMenuLabel className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Move to column
                      </DropdownMenuLabel>
                      <div className="grid grid-cols-2 gap-1 px-1 pb-1.5">
                        {COLUMN_OPTIONS.map((col) => {
                          const isCurrent = col.id === card.status_column;
                          return (
                            <button
                              key={col.id}
                              type="button"
                              disabled={isCurrent}
                              onClick={() => onMoveToColumn(card.id, col.id)}
                              className={`rounded-md px-2 py-1.5 text-left text-xs font-medium transition-colors ${
                                isCurrent
                                  ? "bg-primary/10 font-semibold text-foreground"
                                  : "bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground"
                              }`}>
                              {col.label}
                            </button>
                          );
                        })}
                      </div>
                      <DropdownMenuSeparator className="bg-border" />
                    </>
                  )}
                  <DropdownMenuItem
                    data-add-ai-subtask="true"
                    disabled={aiLoadingTaskId === card.id}
                    onSelect={() => onAddAiSubtasks(card.id)}
                    className="cursor-pointer py-2 text-xs font-medium text-foreground focus:bg-secondary sm:py-1.5">
                    {aiLoadingTaskId === card.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-[var(--chart-3)]" />
                    )}
                    <span>AI task breakdown</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => onAddSubtask(card.id)}
                    className="cursor-pointer py-2 text-xs font-medium text-foreground focus:bg-secondary sm:py-1.5">
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add subtask</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => {
                      setEditContent(card.content);
                      setIsEditing(true);
                    }}
                    className="cursor-pointer py-2 text-xs font-medium text-foreground focus:bg-secondary sm:py-1.5">
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit text</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    data-client-request-trigger="true"
                    onSelect={() => {
                      if (!hasClientResponse) {
                        onToggleWaitingOnClient(card.id);
                      }
                    }}
                    disabled={hasClientResponse}
                    className="cursor-pointer py-2 text-xs font-medium text-foreground focus:bg-secondary sm:py-1.5">
                    <MessageSquare className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />
                    <span>
                      {needsClientInput ? "Clear client request" : "Ask client"}
                    </span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => setShowDriveLinkInput(true)}
                    className="cursor-pointer py-2 text-xs font-medium text-foreground focus:bg-secondary sm:py-1.5">
                    <Link2 className="h-3.5 w-3.5 text-blue-500" />
                    <span>Add Google Drive link</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-border" />
                  <DropdownMenuItem
                    data-client-visible-toggle="menu"
                    onSelect={() => onToggleClientVisible(card.id)}
                    className="cursor-pointer py-2 text-xs font-medium text-foreground focus:bg-secondary sm:py-1.5">
                    {card.client_visible ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {card.client_visible
                        ? "Hide from client page"
                        : "Show on client page"}
                    </span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => onToggleMilestone?.(card.id)}
                    className="cursor-pointer py-2 text-xs font-medium text-foreground focus:bg-secondary sm:py-1.5">
                    <Star className={`h-3.5 w-3.5 ${card.is_milestone ? "text-amber-500" : "text-muted-foreground"}`} />
                    <span>{card.is_milestone ? "Remove milestone" : "Mark as milestone"}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => {
                      setDueDateDraft(card.due_date || "");
                      setShowDueDateInput(true);
                    }}
                    className="cursor-pointer py-2 text-xs font-medium text-foreground focus:bg-secondary sm:py-1.5">
                    <Calendar className="h-3.5 w-3.5 text-blue-500" />
                    <span>{card.due_date ? "Change due date" : "Set due date"}</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-border" />
                  {!showArchivedTasks && canMoveUp && (
                    <DropdownMenuItem
                      onSelect={() => onMoveUp(card.id)}
                      className="cursor-pointer py-2 text-xs font-medium text-foreground focus:bg-secondary sm:py-1.5">
                      <ArrowUp className="h-3.5 w-3.5" />
                      <span>Move up</span>
                    </DropdownMenuItem>
                  )}
                  {!showArchivedTasks && canMoveDown && (
                    <DropdownMenuItem
                      onSelect={() => onMoveDown(card.id)}
                      className="cursor-pointer py-2 text-xs font-medium text-foreground focus:bg-secondary sm:py-1.5">
                      <ArrowDown className="h-3.5 w-3.5" />
                      <span>Move down</span>
                    </DropdownMenuItem>
                  )}
                  {!showArchivedTasks && (
                    <DropdownMenuItem
                      onSelect={() => onCopy(card.id)}
                      className="cursor-pointer py-2 text-xs font-medium text-foreground focus:bg-secondary sm:py-1.5">
                      <Copy className="h-3.5 w-3.5" />
                      <span>Duplicate task</span>
                    </DropdownMenuItem>
                  )}
                  {column.id === "done" && (
                    <DropdownMenuItem
                      onSelect={() =>
                        card.archived
                          ? onUnarchiveTask(card.id)
                          : onArchiveTask(card.id)
                      }
                      className="cursor-pointer py-2 text-xs font-medium text-foreground focus:bg-secondary sm:py-1.5">
                      {card.archived ? (
                        <ArchiveRestore className="h-3.5 w-3.5" />
                      ) : (
                        <Archive className="h-3.5 w-3.5" />
                      )}
                      <span>{card.archived ? "Restore from archive" : "Archive task"}</span>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onSelect={() => onDelete(card.id)}
                    className="cursor-pointer py-2 text-xs font-medium text-destructive focus:bg-destructive/10 focus:text-destructive sm:py-1.5">
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete task</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          {card.parentId && !isEditing && (
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onConvertToTask(card.id);
                }}
                className="inline-flex h-7 items-center rounded px-2 text-xs font-medium text-[var(--chart-1)] transition-colors hover:bg-secondary"
                title="Convert to regular task">
                Promote
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(card.id);
                }}
                className="flex h-7 w-7 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                aria-label="Delete subtask"
                title="Delete subtask">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {(needsClientInput || hasClientResponse) && !showArchivedTasks && (
          <ClientRequestState
            card={card}
            onUpdateClientRequest={onUpdateClientRequest}
          />
        )}

        {card.google_drive_links && card.google_drive_links.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {card.google_drive_links.map((link, idx) => (
              <a
                key={idx}
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[var(--chart-2)] transition-colors hover:opacity-80"
              >
                <FileText className="w-3 h-3" />
                <span className="truncate max-w-[120px]">
                  {link.replace(/https?:\/\/(docs|sheets|drive)\.google\.com\/\w+\/\w+\/([^/]+).*/, "$1")}
                </span>
              </a>
            ))}
          </div>
        )}

        {showDueDateInput && (
          <div
            className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-md border border-border bg-secondary/50 p-2"
            onClick={(e) => e.stopPropagation()}>
            <input
              type="date"
              value={dueDateDraft}
              onChange={(e) => setDueDateDraft(e.target.value)}
              className="h-8 flex-1 rounded border border-border bg-background px-2 text-xs text-foreground"
              aria-label="Due date"
            />
            <button
              type="button"
              onClick={() => {
                onSetDueDate?.(card.id, dueDateDraft || null);
                setShowDueDateInput(false);
              }}
              className="h-8 rounded bg-primary px-2.5 text-xs font-semibold text-primary-foreground">
              Save
            </button>
            {card.due_date && (
              <button
                type="button"
                onClick={() => {
                  onSetDueDate?.(card.id, null);
                  setDueDateDraft("");
                  setShowDueDateInput(false);
                }}
                className="h-8 rounded border border-border px-2 text-xs text-muted-foreground hover:text-foreground">
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowDueDateInput(false)}
              className="flex h-8 w-8 items-center justify-center rounded text-muted-foreground hover:text-foreground"
              aria-label="Close due date picker">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {showDriveLinkInput && (
          <div
            className="mt-2 flex gap-1"
            onClick={(e) => e.stopPropagation()}>
            <input
              type="url"
              value={driveLinkInput}
              onChange={(e) => setDriveLinkInput(e.target.value)}
              placeholder="Paste Google Drive link..."
              className="h-8 flex-1 rounded border border-border bg-background px-2 text-xs text-foreground"
              onKeyDown={(e) => e.key === "Enter" && handleAddDriveLink()}
            />
            <button
              type="button"
              onClick={handleAddDriveLink}
              disabled={!isValidDriveLink(driveLinkInput)}
              className="h-8 rounded bg-[var(--brand)] px-2.5 text-xs font-medium text-[var(--brand-foreground)] disabled:opacity-50"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => {
                setShowDriveLinkInput(false);
                setDriveLinkInput("");
              }}
              className="flex h-8 w-8 items-center justify-center text-xs text-muted-foreground"
              aria-label="Cancel link">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </Card>

      {!card.isCollapsed && subtasks.length > 0 && (
        <div className="ml-4 mt-2 space-y-2">
          {subtasks.map((subtask) => (
            <TaskCardComponent
              key={subtask.id}
              card={subtask}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              isDragging={isDragging}
              isSelected={false}
              onSelect={onSelect}
              onCopy={onCopy}
              onMoveUp={onMoveUp}
              onMoveDown={onMoveDown}
              onMoveToColumn={onMoveToColumn}
              column={column}
              onUpdateTag={onUpdateTag}
              tagConfig={tagConfig}
              subtasks={subtasks.filter((c) => c.parentId === subtask.id)}
              onCardDragOver={onCardDragOver}
              onCardDragLeave={onCardDragLeave}
              onDropOnCard={onDropOnCard}
              dragOverCard={dragOverCard}
              onAddSubtask={onAddSubtask}
              onAddAiSubtasks={onAddAiSubtasks}
              aiLoadingTaskId={aiLoadingTaskId}
              onConvertToTask={onConvertToTask}
              onToggleCollapse={onToggleCollapse}
              onArchiveTask={onArchiveTask}
              onUnarchiveTask={onUnarchiveTask}
              onToggleClientVisible={onToggleClientVisible}
              onToggleWaitingOnClient={onToggleWaitingOnClient}
              onUpdateClientRequest={onUpdateClientRequest}
              onAddGoogleDriveLink={onAddGoogleDriveLink}
              onToggleMilestone={onToggleMilestone}
              onSetDueDate={onSetDueDate}
              showArchivedTasks={showArchivedTasks}
              draggedCard={draggedCard}
              optimisticCards={optimisticCards}
            />
          ))}
        </div>
      )}
    </div>
  );
}
