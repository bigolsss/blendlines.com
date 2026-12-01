"use client";

import type React from "react";
import { Archive, ArchiveRestore, Eye } from "lucide-react";

import { BoardEmptyState } from "@/components/onboarding/BoardEmptyState";
import { TaskCardComponent } from "@/components/board/TaskCard";
import { getColumnAccent } from "@/lib/board-theme";
import type { Column, TagConfigMap, TaskCard } from "@/types/task";

type DragOverPosition = {
  columnId: string;
  index: number;
} | null;

interface BoardColumnProps {
  column: Column;
  columnCards: TaskCard[];
  optimisticCards: TaskCard[];
  tagConfig: TagConfigMap;
  isFirstUse: boolean;
  showArchivedTasks: boolean;
  archivedTasksCount: number;
  draggedCard: string | null;
  dragOverColumn: string | null;
  dragOverPosition: DragOverPosition;
  isDragOverCard: boolean;
  focusedColumn: Column["id"] | null;
  selectedTaskId: string | null;
  dragOverCard: string | null;
  aiLoadingTaskId: string | null;
  onFocusColumn: (columnId: Column["id"]) => void;
  onDragOverColumn: (e: React.DragEvent, columnId: Column["id"]) => void;
  onDragLeaveColumn: (e: React.DragEvent) => void;
  onDropColumn: (e: React.DragEvent, columnId: Column["id"]) => void;
  onAddTask: (columnId: Column["id"], tag?: string | null) => void;
  onShowTemplates: () => void;
  onToggleColumnVisibility: (columnId: Column["id"]) => void;
  onToggleArchiveView: () => void;
  onUpdateCard: (id: string, content: string) => void;
  onDeleteCard: (id: string) => void;
  onDragStart: (e: React.DragEvent, cardId: string) => void;
  onDragEnd: () => void;
  onSelectTask: (taskId: string) => void;
  onCopyTask: (taskId: string) => void;
  onMoveTaskUp: (taskId: string) => void;
  onMoveTaskDown: (taskId: string) => void;
  onMoveToColumn?: (
    cardId: string,
    targetColumnId: TaskCard["status_column"]
  ) => void;
  onUpdateTag: (cardId: string, tag: string | null) => void;
  onCardDragOver: (e: React.DragEvent, cardId: string) => void;
  onCardDragLeave: (e: React.DragEvent, cardId: string) => void;
  onDropOnCard: (e: React.DragEvent, cardId: string) => void;
  onAddSubtask: (parentId: string) => void;
  onAddAiSubtasks: (parentId: string) => void;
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
}

function DropZone({ label }: { label: string }) {
  return (
    <div className="flex h-10 items-center justify-center rounded-lg border border-dashed border-border bg-secondary/70 px-3 opacity-95 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="h-1 w-4 rounded-full bg-[var(--brand)]/70" />
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <div className="h-1 w-4 rounded-full bg-[var(--brand)]/70" />
      </div>
    </div>
  );
}

export function BoardColumn({
  column,
  columnCards,
  optimisticCards,
  tagConfig,
  isFirstUse,
  showArchivedTasks,
  archivedTasksCount,
  draggedCard,
  dragOverColumn,
  dragOverPosition,
  isDragOverCard,
  focusedColumn,
  selectedTaskId,
  dragOverCard,
  aiLoadingTaskId,
  onFocusColumn,
  onDragOverColumn,
  onDragLeaveColumn,
  onDropColumn,
  onAddTask,
  onShowTemplates,
  onToggleColumnVisibility,
  onToggleArchiveView,
  onUpdateCard,
  onDeleteCard,
  onDragStart,
  onDragEnd,
  onSelectTask,
  onCopyTask,
  onMoveTaskUp,
  onMoveTaskDown,
  onMoveToColumn,
  onUpdateTag,
  onCardDragOver,
  onCardDragLeave,
  onDropOnCard,
  onAddSubtask,
  onAddAiSubtasks,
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
}: BoardColumnProps) {
  return (
    <div
      data-column={column.id}
      className={`relative flex w-[min(88vw,22rem)] flex-shrink-0 snap-center flex-col overflow-hidden rounded-xl border border-border/80 bg-card/40 transition-all duration-200 sm:w-[320px] md:w-auto md:rounded-none md:border-0 md:bg-transparent ${
        dragOverColumn === column.id
          ? "ring-2 ring-offset-2 ring-[var(--brand)] scale-[1.01]"
          : ""
      } ${dragOverColumn === "done" ? "done-column-glow" : ""} ${
        focusedColumn === column.id ? "ring-2 ring-[var(--brand)]" : ""
      } cursor-pointer`}
      onClick={() => onFocusColumn(column.id)}
      onDragOver={(e) => onDragOverColumn(e, column.id)}
      onDragLeave={onDragLeaveColumn}
      onDrop={(e) => onDropColumn(e, column.id)}>
      <div className="signal-column-header">
        <span className="font-syne text-xs font-extrabold uppercase tracking-[0.07em] text-foreground">
          {column.title}
        </span>
        <span className="text-xs tabular-nums text-muted-foreground">
          {columnCards.length}
        </span>
        <div
          className="ml-auto h-1.5 w-[18px] rounded-full"
          style={{ background: getColumnAccent(column.id) }}
        />
      </div>

      {(column.id === "waiting" || column.id === "doing") && (
        <div className="border-b border-border px-4 py-1">
          <button
            onClick={() => onToggleColumnVisibility(column.id)}
            className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            title={`Hide ${column.title} column`}>
            <Eye className="w-3 h-3" />
            Hide
          </button>
        </div>
      )}

      {column.id === "done" && (
        <div className="border-b border-border px-4 py-1">
          <button
            onClick={onToggleArchiveView}
            className={`
              flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors duration-200
              ${
                showArchivedTasks
                  ? "chip-warning hover:brightness-95"
                  : "text-muted-foreground hover:text-foreground"
              }
            `}
            title={
              showArchivedTasks ? "Back to active stuff" : "Show the old completed ones"
            }>
            {showArchivedTasks ? (
              <>
                <ArchiveRestore className="w-3 h-3" />
                <span>Old Stuff</span>
              </>
            ) : (
              <>
                <Archive className="w-3 h-3" />
                <span>{archivedTasksCount}</span>
              </>
            )}
          </button>
        </div>
      )}

      <div className="flex-1 overflow-auto p-4 space-y-2 min-h-[400px] relative">
        {columnCards.length === 0 &&
          column.id === "tasks" &&
          isFirstUse &&
          !draggedCard && (
            <BoardEmptyState
              isFirstUse={true}
              onAddTask={() => onAddTask("tasks", null)}
              onShowTemplates={onShowTemplates}
            />
          )}

        {columnCards.length === 0 &&
          !isFirstUse &&
          !draggedCard &&
          column.id !== "tasks" && (
            <BoardEmptyState
              isFirstUse={false}
              columnTitle={column.title}
              onAddTask={() => onAddTask(column.id, null)}
            />
          )}

        {columnCards.map((card, index) => (
          <div key={card.id}>
            {dragOverPosition?.columnId === column.id &&
              dragOverPosition.index === index &&
              draggedCard !== card.id &&
              !isDragOverCard && (
                <div className="relative mb-3">
                  <DropZone label="Drop here" />
                </div>
              )}
            <TaskCardComponent
              card={card}
              onUpdate={onUpdateCard}
              onDelete={onDeleteCard}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              isDragging={draggedCard === card.id}
              isSelected={selectedTaskId === card.id}
              onSelect={onSelectTask}
              onCopy={onCopyTask}
              onMoveUp={onMoveTaskUp}
              onMoveDown={onMoveTaskDown}
              onMoveToColumn={onMoveToColumn}
              column={column}
              onUpdateTag={onUpdateTag}
              tagConfig={tagConfig}
              subtasks={optimisticCards.filter((c) => c.parentId === card.id)}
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
          </div>
        ))}


        {dragOverPosition?.columnId === column.id &&
          dragOverPosition.index >= columnCards.length &&
          !isDragOverCard && (
            <div className="relative mt-4">
              <DropZone label="Drop here" />
            </div>
          )}

          {draggedCard &&
          columnCards.length === 0 &&
          dragOverColumn === column.id &&
          !isDragOverCard && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex h-20 w-full items-center justify-center rounded-lg border border-dashed border-border bg-secondary/70 px-3 opacity-95 shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="h-1 w-6 rounded-full bg-[var(--brand)]/70" />
                  <span className="text-sm font-medium text-muted-foreground">
                    Drop task here
                  </span>
                  <div className="h-1 w-6 rounded-full bg-[var(--brand)]/70" />
                </div>
              </div>
            </div>
          )}

        {column.id === "tasks" && (
          <div className="mt-2">
            <button
              type="button"
              onClick={() => onAddTask(column.id, null)}
              className="min-h-[42px] w-full rounded-md border border-dashed border-border py-2 text-center text-xs font-medium text-muted-foreground transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]">
              + Add task
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
