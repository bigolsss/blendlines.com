import { useEffect } from "react";
import { TaskCard } from "@/types/task";

interface UseKeyboardShortcutsOptions {
  focusedColumn: "tasks" | "waiting" | "doing" | "done" | null;
  selectedTaskId: string | null;
  getColumnCards: (columnId: "tasks" | "waiting" | "doing" | "done") => TaskCard[];
  navigateToColumn: (direction: "left" | "right") => void;
  selectTask: (direction: "up" | "down") => void;
  handleAddCard: (columnId?: "tasks" | "waiting" | "doing" | "done", tag?: string | null) => void;
  handleCopyTask: (taskId: string) => void;
  handleDeleteCard: (taskId: string) => void;
}

export function useKeyboardShortcuts({
  focusedColumn,
  selectedTaskId,
  navigateToColumn,
  selectTask,
  handleAddCard,
  handleCopyTask,
  handleDeleteCard,
}: UseKeyboardShortcutsOptions) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const isCtrlCmd = e.ctrlKey || e.metaKey;

      switch (e.key) {
        case "n":
        case "N":
          if (isCtrlCmd) {
            e.preventDefault();
            handleAddCard("tasks", null);
          }
          break;
        case "c":
        case "C":
          if (isCtrlCmd && selectedTaskId) {
            e.preventDefault();
            handleCopyTask(selectedTaskId);
          }
          break;
        case "ArrowLeft":
          e.preventDefault();
          navigateToColumn("left");
          break;
        case "ArrowRight":
          e.preventDefault();
          navigateToColumn("right");
          break;
        case "ArrowUp":
          e.preventDefault();
          selectTask("up");
          break;
        case "ArrowDown":
          e.preventDefault();
          selectTask("down");
          break;
        case "Enter":
          if (selectedTaskId && !e.shiftKey) {
            e.preventDefault();
            // Start editing the selected task
            const taskElement = document.querySelector(
              `[data-card-id="${selectedTaskId}"]`
            );
            if (taskElement) {
              const editButton = taskElement.querySelector(
                'p[role="button"], p.cursor-text'
              ) as HTMLElement;
              editButton?.click();
            }
          }
          break;
        case "Delete":
        case "Backspace":
          if (selectedTaskId && isCtrlCmd) {
            e.preventDefault();
            handleDeleteCard(selectedTaskId);
          }
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [
    focusedColumn,
    selectedTaskId,
    navigateToColumn,
    selectTask,
    handleAddCard,
    handleCopyTask,
    handleDeleteCard,
  ]);
}
