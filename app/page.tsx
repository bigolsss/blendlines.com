"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";

declare global {
  interface Window {
    markOnboardingComplete?: (stepId: string) => void;
  }
}
import {
  Plus,
  Search,
  Star,
  AlertTriangle,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { CollapsibleHeader } from "@/components/layout/CollapsibleHeader";
import { GitHubIcon } from "@/components/ui/github-icon";
import { siteConfig } from "@/lib/seo";
import { BoardFilters } from "@/components/board/BoardFilters";
import { BoardColumn } from "@/components/board/BoardColumn";
import { CommandSearchDialog } from "@/components/board/CommandSearchDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DemoBottomBanner } from "@/components/demo/demo-bottom-banner";
import { GuidedTour } from "@/components/demo/guided-tour";
import { showCelebrationToast } from "@/components/ui/celebration-toast";
import { OnboardingChecklist } from "@/components/onboarding/OnboardingChecklist";
import { TemplateTasksDialog } from "@/components/onboarding/TemplateTasksDialog";
import { WelcomeModal } from "@/components/onboarding/WelcomeModal";
import { ShareClientDialog } from "@/components/dialogs/ShareClientDialog";
import { useOptimisticTasks } from "@/hooks/use-optimistic-tasks";
import {
  loadTasksFromSupabase,
  syncWithSupabase,
} from "@/hooks/use-supabase-sync";
import { useAuth } from "@/lib/supabase/auth-context";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { useClientSettings } from "@/hooks/use-client-settings";
import { useOnboardingModals } from "@/hooks/use-onboarding-modals";
import { useClientPolling } from "@/hooks/use-client-polling";
import {
  buildDefaultTagConfig,
  getColumnAccent,
  normalizeTagConfig,
} from "@/lib/board-theme";
import { emitCompleteOnboardingQuest } from "@/lib/onboarding-quests";
import {
  buildOpenClientRequestUpdates,
  buildResolvedClientRequestUpdates,
} from "@/lib/client-requests";
import {
  calculateInsertPosition,
  getRootColumnCards,
  buildSubtaskDropUpdates,
} from "@/lib/task-board";
import {
  isTaskDueSoon,
  isTaskOverdue,
  parseDueDateMs,
} from "@/lib/task-urgency";
import {
  type Column,
  type TagConfigMap,
  type TaskCard,
} from "@/types/task";

const columns: Column[] = [
  {
    id: "tasks",
    title: "To Do",
    color: "text-primary",
    bgColor: "bg-surface",
    borderColor: "border-slate-100",
  },
  {
    id: "waiting",
    title: "In Progress",
    color: "text-primary",
    bgColor: "bg-surface",
    borderColor: "border-slate-100",
  },
  {
    id: "doing",
    title: "Review",
    color: "text-primary",
    bgColor: "bg-surface",
    borderColor: "border-slate-100",
  },
  {
    id: "done",
    title: "Done",
    color: "text-primary",
    bgColor: "bg-surface",
    borderColor: "border-slate-100",
  },
];

const GUEST_BOARD_STORAGE_KEY = "blendlines_guest_board_v1";
const GUEST_EDITS_COUNT_KEY = "blendlines_guest_edits_v1";

interface FlowBoardProps {
  demoSet?: string;
}

export default function FlowBoard({ demoSet = "indie" }: FlowBoardProps = {}) {
  const [tagConfig, setTagConfig] = useState<TagConfigMap>(buildDefaultTagConfig());

  // cards state is now managed by useOptimisticTasks hook
  const [draggedCard, setDraggedCard] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  const [dragOverCard, setDragOverCard] = useState<string | null>(null);
  const [dragOverPosition, setDragOverPosition] = useState<{
    columnId: string;
    index: number;
  } | null>(null);
  const [isDragOverCard, setIsDragOverCard] = useState(false);
  const [completedToday, setCompletedToday] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationMessage, setCelebrationMessage] = useState("");
  const [confetti, setConfetti] = useState<
    Array<{ id: number; x: number; y: number; color: string; delay: number }>
  >([]);
  const [activeFilters, setActiveFilters] = useState<
    Set<string | "unassigned">
  >(new Set(["personal", "job1", "job2", "job3", "unassigned"]));
  const [editingTagKey, setEditingTagKey] = useState<string | null>(null);
  const [editingTagLabel, setEditingTagLabel] = useState("");
  const [editingTagColor, setEditingTagColor] = useState("");
  const [showCreateFilter, setShowCreateFilter] = useState(false);
  const [newFilterLabel, setNewFilterLabel] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [cardToDelete, setCardToDelete] = useState<string | null>(null);
  const [deleteFilterDialogOpen, setDeleteFilterDialogOpen] = useState(false);
  const [filterToDelete, setFilterToDelete] = useState<string | null>(null);
  const [showArchivedTasks, setShowArchivedTasks] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoTasksCount, setDemoTasksCount] = useState(0);
  const [guestEditsCount, setGuestEditsCount] = useState(0);
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);
  const [hasShownDemoLimitPrompt, setHasShownDemoLimitPrompt] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [focusedColumn, setFocusedColumn] = useState<
    "tasks" | "waiting" | "doing" | "done" | null
  >(null);
  const [activeMobileColumn, setActiveMobileColumn] = useState<
    "tasks" | "waiting" | "doing" | "done"
  >("tasks");
  const [, setIsNewUser] = useState(false);
  const [aiLoadingTaskId, setAiLoadingTaskId] = useState<string | null>(null);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [commandSearchOpen, setCommandSearchOpen] = useState(false);
  const [dueSoonOnly, setDueSoonOnly] = useState(false);
  const [isFirstUse, setIsFirstUse] = useState(false);

  // Client settings (branding & PIN)
  const clientSettings = useClientSettings();

  // Ref to access current cards inside polling interval without stale closures
  const optimisticCardsRef = useRef<TaskCard[]>([]);
  const boardScrollRef = useRef<HTMLDivElement>(null);
  const guestBoardHydratedRef = useRef(false);

  const [showGuidedTour, setShowGuidedTour] = useState(false);
  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(new Set());
  const { user, loading: authLoading, signInWithGoogle } = useAuth();

  const {
    tasks: optimisticCards,
    addTask,
    updateTask,
    deleteTask,
    forceSync,
    isSyncing,
    lastSyncError,
    setTasksFromExternal,
    loadDemoData,
  } = useOptimisticTasks([], {
    onSync: async (operations, userId) => {
      const result = await syncWithSupabase(operations, userId);
      if (!result.success) {
        throw new Error(result.error || "Sync failed");
      }
      return result;
    },
    userId: user?.id,
  });

  // Keep ref in sync with latest cards so polling interval never has stale data
  useEffect(() => {
    optimisticCardsRef.current = optimisticCards;
  });

  // Persist full guest board snapshot to localStorage so edits survive reload & Google OAuth redirect
  useEffect(() => {
    if (!isDemoMode || user || !guestBoardHydratedRef.current) return;
    try {
      localStorage.setItem(
        GUEST_BOARD_STORAGE_KEY,
        JSON.stringify(optimisticCards)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [isDemoMode, user, optimisticCards]);

  const recordGuestEdit = useCallback(() => {
    if (!isDemoMode || user) return;
    setGuestEditsCount((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem(GUEST_EDITS_COUNT_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, [isDemoMode, user]);

  // Surface any database sync failure clearly so saves never fail silently
  useEffect(() => {
    if (lastSyncError && user && !isLoading) {
      toast.error("Could not save changes to cloud", {
        description: lastSyncError,
        action: {
          label: "Retry",
          onClick: () => {
            void forceSync();
          },
        },
        duration: 6000,
      });
    }
  }, [lastSyncError, user, isLoading, forceSync]);

  const openClientRequestCount = optimisticCards.filter(
    (card) =>
      (card.needs_client_input || card.waiting_on_client) &&
      !card.client_responded_at
  ).length;

  useClientPolling({
    userId: user?.id,
    openRequestCount: openClientRequestCount,
    cardsRef: optimisticCardsRef,
    updateTask,
  });

  const handleUpdateCard = async (cardId: string, content: string) => {
    updateTask(cardId, { content: content.slice(0, 200) });
    recordGuestEdit();
  };

  const handleAddCard = async (
    columnId?: "tasks" | "waiting" | "doing" | "done",
    tag?: string | null,
    initialContent?: string
  ) => {
    if (isDemoMode && demoTasksCount >= 6 && !hasShownDemoLimitPrompt) {
      setShowSignInPrompt(true);
      setHasShownDemoLimitPrompt(true);
    }

    emitCompleteOnboardingQuest("create_task");

    // Calculate position for new task (add at the end)
    const targetColumnId = columnId || "tasks";
    const columnCards = getColumnCards(targetColumnId);
    let newPosition = 1000;

    if (columnCards.length > 0) {
      const lastCard = columnCards[columnCards.length - 1];
      newPosition = (lastCard.position || 1000) + 500;
    }

    const newCardData = {
      content: initialContent || "What's on your mind?",
      status_column: targetColumnId,
      tag: tag || null,
      position: newPosition,
    };

    if (isDemoMode) {
      const tempId = addTask(newCardData);
      const newCard = { ...newCardData, id: tempId };

      const existingDemoTasks = JSON.parse(
        localStorage.getItem("userDemoTasks") || "[]"
      );
      existingDemoTasks.push(newCard);
      localStorage.setItem("userDemoTasks", JSON.stringify(existingDemoTasks));

      setDemoTasksCount(existingDemoTasks.length);
      recordGuestEdit();
    } else {
      addTask(newCardData);
      localStorage.setItem("hasCreatedTask", "true");
      setIsFirstUse(false);
    }
  };

  // Onboarding modals management
  const onboarding = useOnboardingModals({
    optimisticCards,
    deleteTask,
    handleAddCard,
  });

  const handleUpdateTag = async (cardId: string, tag: string | null) => {
    if (tag) {
      emitCompleteOnboardingQuest("add_tag");
    }
    recordGuestEdit();

    // Find the current task to preserve its position
    const currentTask = optimisticCards.find(card => card.id === cardId);
    const currentPosition = currentTask?.position;
    
    // If the task doesn't have a position, assign one based on its current index
    if (currentPosition === undefined && currentTask) {
      const columnCards = getColumnCards(currentTask.status_column);
      const currentIndex = columnCards.findIndex(card => card.id === cardId);
      if (currentIndex !== -1) {
        // Calculate position based on current index to maintain order
        let newPosition = 1000; // Default
        if (currentIndex === 0) {
          // First item
          newPosition = columnCards.length > 1 ? (columnCards[1].position || 1000) - 500 : 1000;
        } else if (currentIndex === columnCards.length - 1) {
          // Last item
          newPosition = (columnCards[currentIndex - 1].position || 1000) + 500;
        } else {
          // Middle item - position between neighbors
          const prevPos = columnCards[currentIndex - 1].position || 1000;
          const nextPos = columnCards[currentIndex + 1].position || 1000;
          newPosition = prevPos + (nextPos - prevPos) / 2;
        }
        
        // Update with both tag and position to maintain order
        updateTask(cardId, { tag, position: newPosition });
        return;
      }
    }
    
    // If task already has position, just update the tag
    updateTask(cardId, { tag });
  };

  const handleDeleteCard = (cardId: string) => {
    setCardToDelete(cardId);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteCard = async () => {
    if (cardToDelete) {
      const deletedCard = optimisticCards.find((c) => c.id === cardToDelete);
      const deletedSubtasks = optimisticCards.filter(
        (c) => c.parentId === cardToDelete
      );

      // Delete subtasks along with parent to prevent orphans
      deletedSubtasks.forEach((sub) => deleteTask(sub.id));
      deleteTask(cardToDelete);
      recordGuestEdit();

      if (cardToDelete === selectedTaskId) {
        setSelectedTaskId(null);
      }
      setDeleteDialogOpen(false);
      setCardToDelete(null);

      if (deletedCard) {
        toast("Task deleted", {
          description:
            deletedCard.content.length > 56
              ? `${deletedCard.content.slice(0, 56)}…`
              : deletedCard.content,
          duration: 6000,
          action: {
            label: "Undo",
            onClick: () => {
              const restoredParentId = addTask({
                content: deletedCard.content,
                status_column: deletedCard.status_column,
                tag: deletedCard.tag,
                parentId: deletedCard.parentId,
                isCollapsed: deletedCard.isCollapsed,
                position: deletedCard.position,
                archived: deletedCard.archived,
                client_visible: deletedCard.client_visible,
                waiting_on_client: deletedCard.waiting_on_client,
                needs_client_input: deletedCard.needs_client_input,
                client_request_type: deletedCard.client_request_type,
                client_request_instructions:
                  deletedCard.client_request_instructions,
                google_drive_links: deletedCard.google_drive_links,
                due_date: deletedCard.due_date,
                is_milestone: deletedCard.is_milestone,
              });
              deletedSubtasks.forEach((sub) => {
                addTask({
                  content: sub.content,
                  status_column: sub.status_column,
                  tag: sub.tag,
                  parentId: restoredParentId,
                  isCollapsed: sub.isCollapsed,
                  position: sub.position,
                });
              });
              toast.success("Task restored", { duration: 2000 });
            },
          },
        });
      }
    }
  };

  const cancelDeleteCard = () => {
    setDeleteDialogOpen(false);
    setCardToDelete(null);
  };

  const handleToggleClientVisible = (cardId: string) => {
    const task = optimisticCards.find((card) => card.id === cardId);
    if (task) {
      const nextVisible = !task.client_visible;
      if (nextVisible && typeof window !== 'undefined' && window.markOnboardingComplete) {
        window.markOnboardingComplete('mark_client_visible');
      }

      updateTask(cardId, {
        client_visible: nextVisible,
        ...(nextVisible
          ? {}
          : buildResolvedClientRequestUpdates()),
      });
    }
  };

  const handleToggleWaitingOnClient = (cardId: string) => {
    const task = optimisticCards.find((card) => card.id === cardId);
    if (task) {
      const currentlyNeedsInput =
        task.needs_client_input || task.waiting_on_client || false;
      const nextNeedsInput = !currentlyNeedsInput;

      if (nextNeedsInput && typeof window !== 'undefined' && window.markOnboardingComplete) {
        window.markOnboardingComplete('request_client_input');
      }

      updateTask(
        cardId,
        nextNeedsInput
          ? buildOpenClientRequestUpdates(task)
          : buildResolvedClientRequestUpdates()
      );
    }
  };

  const handleUpdateClientRequest = (
    cardId: string,
    updates: Partial<TaskCard>
  ) => {
    updateTask(cardId, updates);
  };

  const handleAddGoogleDriveLink = (cardId: string, link: string) => {
    const card = optimisticCards.find((c) => c.id === cardId);
    if (!card) return;
    
    const existingLinks = card.google_drive_links || [];
    if (!existingLinks.includes(link)) {
      updateTask(cardId, {
        google_drive_links: [...existingLinks, link],
      });
    }
  };

  const handleToggleMilestone = (cardId: string) => {
    const card = optimisticCards.find((c) => c.id === cardId);
    if (!card) return;
    updateTask(cardId, { is_milestone: !card.is_milestone });
  };

  const handleSetDueDate = (cardId: string, date: string | null) => {
    updateTask(cardId, { due_date: date });
  };

  const getColumnCards = useCallback(
    (columnId: "tasks" | "waiting" | "doing" | "done") => {
      const filtered = getRootColumnCards(optimisticCards, columnId)
        .filter((card: TaskCard) => {
          // For "done" column, filter based on archive visibility
          if (columnId === "done") {
            if (showArchivedTasks) {
              // Show only archived tasks when archive view is active
              if (!card.archived) return false;
            } else {
              // Hide archived tasks in normal view
              if (card.archived) return false;
            }
          }

          if (dueSoonOnly && !isTaskDueSoon(card)) {
            return false;
          }

          // Handle "unassigned" filter for tasks without tags
          if (card.tag === null || card.tag === undefined) {
            return activeFilters.has("unassigned");
          }

          // Handle regular tag filters
          return activeFilters.has(card.tag);
        });

      if (dueSoonOnly) {
        return [...filtered].sort((a, b) => {
          const aMs = parseDueDateMs(a.due_date) ?? Number.MAX_SAFE_INTEGER;
          const bMs = parseDueDateMs(b.due_date) ?? Number.MAX_SAFE_INTEGER;
          return aMs - bMs;
        });
      }

      return filtered;
    },
    [optimisticCards, activeFilters, showArchivedTasks, dueSoonOnly]
  );

  const handleMoveTaskUp = useCallback(
    (taskId: string) => {
      const task = optimisticCards.find((card) => card.id === taskId);
      if (!task) return;

      const columnCards = getColumnCards(task.status_column);
      const currentIndex = columnCards.findIndex((card) => card.id === taskId);

      // Can't move up if already at the top
      if (currentIndex <= 0) return;

      const targetCard = columnCards[currentIndex - 1];
      const targetPosition = targetCard.position || 1000;

      // Calculate new position between the card above the target and the target
      let newPosition: number;
      if (currentIndex === 1) {
        // Moving to first position
        newPosition = targetPosition - 500;
      } else {
        // Moving between two cards
        const cardAboveTarget = columnCards[currentIndex - 2];
        const abovePosition = cardAboveTarget.position || 1000;
        newPosition = abovePosition + (targetPosition - abovePosition) / 2;
      }

      updateTask(taskId, { position: newPosition });
      recordGuestEdit();
    },
    [optimisticCards, getColumnCards, updateTask, recordGuestEdit]
  );

  const handleMoveTaskDown = useCallback(
    (taskId: string) => {
      const task = optimisticCards.find((card) => card.id === taskId);
      if (!task) return;

      const columnCards = getColumnCards(task.status_column);
      const currentIndex = columnCards.findIndex((card) => card.id === taskId);

      // Can't move down if already at the bottom
      if (currentIndex >= columnCards.length - 1) return;

      const targetCard = columnCards[currentIndex + 1];
      const targetPosition = targetCard.position || 1000;

      // Calculate new position between the target and the card below
      let newPosition: number;
      if (currentIndex === columnCards.length - 2) {
        // Moving to last position
        newPosition = targetPosition + 500;
      } else {
        // Moving between two cards
        const cardBelowTarget = columnCards[currentIndex + 2];
        const belowPosition = cardBelowTarget.position || 1000;
        newPosition = targetPosition + (belowPosition - targetPosition) / 2;
      }

      updateTask(taskId, { position: newPosition });
      recordGuestEdit();
    },
    [optimisticCards, getColumnCards, updateTask, recordGuestEdit]
  );

  const handleCopyTask = useCallback(
    (taskId: string) => {
      const taskToCopy = optimisticCards.find((card) => card.id === taskId);
      if (!taskToCopy) return;

      const copiedTask = {
        content: taskToCopy.content + " (Copy)",
        status_column: taskToCopy.status_column,
        tag: taskToCopy.tag,
        parentId: taskToCopy.parentId,
      };

      addTask(copiedTask);
      recordGuestEdit();
    },
    [optimisticCards, addTask, recordGuestEdit]
  );

  const handlePromptGoogleSignIn = useCallback(async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Failed to start Google sign-in:", error);
      setError(
        error instanceof Error ? error.message : "Failed to start sign-in"
      );
    }
  }, [setError, signInWithGoogle]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    focusedColumn,
    selectedTaskId,
    getColumnCards,
    navigateToColumn: useCallback((direction: "left" | "right") => {
      const columnOrder: Array<"tasks" | "waiting" | "doing" | "done"> = [
        "tasks",
        "waiting",
        "doing",
        "done",
      ];
      const currentIndex = focusedColumn
        ? columnOrder.indexOf(focusedColumn)
        : 0;

      if (direction === "left" && currentIndex > 0) {
        setFocusedColumn(columnOrder[currentIndex - 1]);
      } else if (
        direction === "right" &&
        currentIndex < columnOrder.length - 1
      ) {
        setFocusedColumn(columnOrder[currentIndex + 1]);
      }
    }, [focusedColumn]),
    selectTask: useCallback((direction: "up" | "down") => {
      if (!focusedColumn) return;

      const columnTasks = getColumnCards(focusedColumn);
      if (columnTasks.length === 0) return;

      const currentIndex = selectedTaskId
        ? columnTasks.findIndex((task) => task.id === selectedTaskId)
        : -1;

      if (direction === "down") {
        const nextIndex =
          currentIndex < columnTasks.length - 1 ? currentIndex + 1 : 0;
        setSelectedTaskId(columnTasks[nextIndex].id);
      } else if (direction === "up") {
        const nextIndex =
          currentIndex > 0 ? currentIndex - 1 : columnTasks.length - 1;
        setSelectedTaskId(columnTasks[nextIndex].id);
      }
    }, [focusedColumn, selectedTaskId, getColumnCards]),
    handleAddCard,
    handleCopyTask,
    handleDeleteCard,
  });

  // Congratulations modal event listener
  useEffect(() => {
    const handleShowCongratulationsModal = () => {
      onboarding.setShowCongratulationsModal(true);
    };

    window.addEventListener(
      "showCongratulationsModal",
      handleShowCongratulationsModal
    );
    return () =>
      window.removeEventListener(
        "showCongratulationsModal",
        handleShowCongratulationsModal
      );
  }, [onboarding]);

  // Trigger celebration toast when congratulations modal is shown
  useEffect(() => {
    if (onboarding.showCongratulationsModal) {
      showCelebrationToast({
        onStartReal: () => {
          onboarding.setShowCongratulationsModal(false);
          void handlePromptGoogleSignIn();
        },
        onContinue: () => {
          onboarding.setShowCongratulationsModal(false);
        },
      });
    }
  }, [handlePromptGoogleSignIn, onboarding.showCongratulationsModal, onboarding]);

  const handleDragStart = (e: React.DragEvent, cardId: string) => {
    setDraggedCard(cardId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnd = () => {
    setDraggedCard(null);
    setDragOverColumn(null);
    setDragOverPosition(null);
    setIsDragOverCard(false);
    setDragOverCard(null);
  };

  const handleDragOver = (e: React.DragEvent, columnId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverColumn(columnId);

    // Only calculate position if we're not over a card (for reordering)
    if (!isDragOverCard) {
      // Calculate position based on cursor position with larger drop zones
      const rect = e.currentTarget.getBoundingClientRect();
      const y = e.clientY - rect.top;
      const columnCards = getColumnCards(
        columnId as "tasks" | "waiting" | "doing" | "done"
      );

      // Find the insertion index based on y position
      let insertIndex = columnCards.length; // Default to end

      if (columnCards.length > 0) {
        // Increased card height estimate and reduced header to create larger drop zones
        const estimatedCardHeight = 140; // Increased from 120
        const headerHeight = 50; // Reduced from 60

        // Calculate insertion index with more generous spacing
        const adjustedY = Math.max(0, y - headerHeight);
        insertIndex = Math.floor(adjustedY / estimatedCardHeight);
        insertIndex = Math.max(0, Math.min(insertIndex, columnCards.length));
      }

      setDragOverPosition({ columnId, index: insertIndex });
    } else {
      // Clear position when over a card (nesting mode)
      setDragOverPosition(null);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragOverColumn(null);
      setDragOverPosition(null);
      setIsDragOverCard(false);
    }
  };

  const calculateNewPosition = useCallback(
    (columnId: "tasks" | "waiting" | "doing" | "done", insertIndex: number) => {
      return calculateInsertPosition(getColumnCards(columnId), insertIndex);
    },
    [getColumnCards]
  );

  const handleMoveTaskToColumn = useCallback(
    (
      cardId: string,
      columnId: "tasks" | "waiting" | "doing" | "done",
      insertIndex?: number
    ) => {
      const cardData = optimisticCards.find((card) => card.id === cardId);
      if (!cardData) return;

      const wasCompleted = cardData.status_column === "done";
      const isBeingCompleted =
        columnId === "done" && cardData.status_column !== "done";
      const targetIndex =
        insertIndex !== undefined ? insertIndex : getColumnCards(columnId).length;
      const newPosition = calculateNewPosition(columnId, targetIndex);

      if (cardData.parentId) {
        updateTask(cardId, {
          status_column: columnId,
          parentId: null,
          position: newPosition,
        });
      } else {
        updateTask(cardId, {
          status_column: columnId,
          position: newPosition,
        });
      }

      recordGuestEdit();

      if (isBeingCompleted) {
        triggerCelebration();
        setCompletedToday((prev: number) => prev + 1);
        emitCompleteOnboardingQuest("complete_task");
      }

      if (cardData.status_column !== columnId && !isBeingCompleted) {
        emitCompleteOnboardingQuest("move_task");
        const targetLabel =
          columns.find((c) => c.id === columnId)?.title || columnId;
        toast.message(`Moved to ${targetLabel}`, { duration: 1800 });
      }

      if (wasCompleted && columnId !== "done") {
        setCompletedToday((prev: number) => Math.max(0, prev - 1));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- triggerCelebration is declared below and stable in behavior
    [optimisticCards, getColumnCards, calculateNewPosition, updateTask, recordGuestEdit]
  );

  const handleDrop = async (
    e: React.DragEvent,
    columnId: "tasks" | "waiting" | "doing" | "done"
  ) => {
    e.preventDefault();
    if (draggedCard) {
      const insertIndex =
        dragOverPosition?.columnId === columnId
          ? dragOverPosition.index
          : getColumnCards(columnId).length;
      handleMoveTaskToColumn(draggedCard, columnId, insertIndex);
    }
    setDraggedCard(null);
    setDragOverColumn(null);
    setDragOverPosition(null);
  };

  // Update the triggerCelebration function to also flash the goals toggle
  const triggerCelebration = () => {
    // Suppress celebration during guided tour
    if (showGuidedTour) return;
    // Flash the goals toggle button with modern styling
    const toggleButton = document.querySelector(".goals-toggle");
    if (toggleButton) {
      toggleButton.classList.add("animate-bounce");
      toggleButton.classList.add("ring-2");
      toggleButton.classList.add("ring-amber-400");
      toggleButton.classList.add("ring-offset-2");
      toggleButton.classList.add("bg-amber-50");
      toggleButton.classList.add("border-amber-300");

      setTimeout(() => {
        toggleButton.classList.remove("animate-bounce");
        toggleButton.classList.remove("ring-2");
        toggleButton.classList.remove("ring-amber-400");
        toggleButton.classList.remove("ring-offset-2");
        toggleButton.classList.remove("bg-amber-50");
        toggleButton.classList.remove("border-amber-300");
      }, 1500);
    }

    const messages = [
      "Great work! Task completed.",
      "Nice one! Another task done.",
      "Well done! Keep the momentum going.",
      "Task crushed! You're on a roll.",
      "Good progress! Keep it up.",
      "Nice work! Getting things done.",
      "Solid work! Another win.",
      "Great job! Stay focused.",
      "Done! You're making progress.",
      "Task completed! Keep the flow going.",
      "Nice! You're building momentum.",
      "Well done! Progress looks good.",
      "Task done! Keep the wins coming.",
      "Great work! Stay in the zone.",
      "Nice one! You're on fire.",
      "Task crushed! Keep the streak going.",
      "Good job! Making real progress.",
      "Done! Another step forward.",
      "Well done! You're in the flow.",
      "Task completed! Keep it up.",
      "Nice work! Momentum is building.",
      "Great job! Stay productive.",
      "Done! One more checked off.",
      "Well done! Keep the good work.",
      "Task crushed! You're doing great.",
    ];

    setCelebrationMessage(
      messages[Math.floor(Math.random() * messages.length)]
    );
    setShowCelebration(true);

    // Create confetti with precomputed delays so render stays pure
    const newConfetti = Array.from({ length: 20 }, (_, i) => ({
      id: Date.now() + i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 0.5,
      color: ["#fbbf24", "#34d399", "#60a5fa", "#f472b6", "#a78bfa"][
        Math.floor(Math.random() * 5)
      ],
    }));
    setConfetti(newConfetti);

    // Clear celebration after animation
    setTimeout(() => {
      setShowCelebration(false);
      setConfetti([]);
    }, 3000);
  };

  const saveActiveFiltersToDatabase = async (filters: Set<string | "unassigned">) => {
    if (!user) return;
    
    try {
      await fetch('/api/user-preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ activeFilters: Array.from(filters) }),
      });
    } catch (error) {
      console.error('Failed to save active filters to database:', error);
    }
  };

  const toggleFilter = (tag: string | "unassigned") => {
    if (typeof window !== 'undefined' && window.markOnboardingComplete) {
      window.markOnboardingComplete('use_filters');
    }

    setActiveFilters((prev: Set<string | "unassigned">) => {
      const newFilters = new Set(prev);
      if (newFilters.has(tag)) {
        newFilters.delete(tag);
      } else {
        newFilters.add(tag);
      }
      
      // Save to database if user is authenticated
      if (user) {
        saveActiveFiltersToDatabase(newFilters);
      } else if (isDemoMode) {
        // Save to localStorage in demo mode
        localStorage.setItem("demoActiveFilters", JSON.stringify(Array.from(newFilters)));
      }
      
      return newFilters;
    });
  };

  const getAvailableColors = () => {
    const usedColors = Object.values(tagConfig).map((config) => config.color);
    const availableColors = [
      "#ef4444", "#f87171", "#dc2626",
      "#ec4899", "#f472b6", "#db2777",
      "#f43f5e", "#fb7185", "#e11d48",
      "#f97316", "#fb923c", "#ea580c",
      "#f59e0b", "#fbbf24", "#d97706",
      "#eab308", "#facc15", "#ca8a04",
      "#84cc16", "#a3e635", "#65a30d",
      "#22c55e", "#4ade80", "#16a34a",
      "#10b981", "#34d399", "#059669",
      "#14b8a6", "#2dd4bf", "#0d9488",
      "#06b6d4", "#22d3ee", "#0891b2",
      "#0ea5e9", "#38bdf8", "#0284c7",
      "#6366f1", "#818cf8", "#4f46e5",
      "#8b5cf6", "#a78bfa", "#7c3aed",
      "#a855f7", "#c084fc", "#9333ea",
      "#d946ef", "#e879f9", "#c026d3",
      "#64748b", "#94a3b8", "#475569",
      "#6b7280", "#9ca3af", "#4b5563",
      "#71717a", "#a1a1aa", "#52525b",
      "#78716c", "#a8a29e", "#57534e",
      "#44403c", "#a8a29e", "#57534e",
    ];
    return (
      availableColors.find((color) => !usedColors.includes(color)) ||
      availableColors[Math.floor(Math.random() * availableColors.length)]
    );
  };

  const handleCreateFilter = async () => {
    if (newFilterLabel.trim() && newFilterLabel.length <= 20) {
      if (typeof window !== 'undefined' && window.markOnboardingComplete) {
        window.markOnboardingComplete('use_filters');
      }

      const filterKey = newFilterLabel.toLowerCase().replace(/[^a-z0-9]/g, "");
      const newColor = getAvailableColors();

      const newTagConfig = {
        ...tagConfig,
        [filterKey]: {
          label: newFilterLabel.trim(),
          color: newColor,
          textColor: "text-white",
          bgColor: newColor,
        },
      };

      setTagConfig(newTagConfig);
      setActiveFilters((prev) => new Set([...prev, filterKey]));
      
      // Save to database if user is authenticated, or localStorage if in demo mode
      if (user) {
        try {
          await fetch('/api/user-preferences', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ tagConfig: newTagConfig }),
          });
        } catch (error) {
          console.error('Failed to save new filter to database:', error);
        }
      } else if (isDemoMode) {
        // Save to localStorage in demo mode
        localStorage.setItem("demoTagConfig", JSON.stringify(newTagConfig));
      }
      
      setNewFilterLabel("");
      setShowCreateFilter(false);
    }
  };

  const handleDeleteFilter = (filterKey: string) => {
    setFilterToDelete(filterKey);
    setDeleteFilterDialogOpen(true);
  };

  const confirmDeleteFilter = async () => {
    if (filterToDelete) {
      // Update all tasks with this tag to have null tag (unassigned)
      optimisticCards.forEach((card) => {
        if (card.tag === filterToDelete) {
          updateTask(card.id, { tag: null });
        }
      });

      // Remove filter from tagConfig
      const newTagConfig = { ...tagConfig };
      delete newTagConfig[filterToDelete];
      
      setTagConfig(newTagConfig);

      // Save to database if user is authenticated, or localStorage if in demo mode
      if (user) {
        try {
          await fetch('/api/user-preferences', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ tagConfig: newTagConfig }),
          });
        } catch (error) {
          console.error('Failed to save filter deletion to database:', error);
        }
      } else if (isDemoMode) {
        // Save to localStorage in demo mode
        localStorage.setItem("demoTagConfig", JSON.stringify(newTagConfig));
      }

      // Remove from active filters and add unassigned if not already active
      setActiveFilters((prev) => {
        const newFilters = new Set(prev);
        newFilters.delete(filterToDelete);
        newFilters.add("unassigned");
        return newFilters;
      });

      setDeleteFilterDialogOpen(false);
      setFilterToDelete(null);
    }
  };

  const cancelDeleteFilter = () => {
    setDeleteFilterDialogOpen(false);
    setFilterToDelete(null);
  };

  // Archive functionality with undo toast
  const handleArchiveTask = (cardId: string) => {
    const task = optimisticCards.find((c) => c.id === cardId);
    updateTask(cardId, { archived: true });
    recordGuestEdit();
    toast("Task archived", {
      description: task?.content
        ? task.content.length > 56
          ? `${task.content.slice(0, 56)}…`
          : task.content
        : undefined,
      duration: 5000,
      action: {
        label: "Undo",
        onClick: () => {
          updateTask(cardId, { archived: false });
          toast.success("Task restored from archive", { duration: 2000 });
        },
      },
    });
  };

  const handleUnarchiveTask = (cardId: string) => {
    updateTask(cardId, { archived: false });
    recordGuestEdit();
  };

  const handleResetFilters = () => {
    const allFilterKeys = new Set<string | "unassigned">([
      ...Object.keys(tagConfig),
      "unassigned",
    ]);
    setActiveFilters(allFilterKeys);
    setDueSoonOnly(false);
    if (user) {
      saveActiveFiltersToDatabase(allFilterKeys);
    } else if (isDemoMode) {
      localStorage.setItem(
        "demoActiveFilters",
        JSON.stringify(Array.from(allFilterKeys))
      );
    }
  };

  const handleFocusSingleTag = (tagKey: string | "unassigned") => {
    emitCompleteOnboardingQuest("use_filters");
    const focused = new Set<string | "unassigned">([tagKey]);
    setActiveFilters(focused);
    if (user) {
      saveActiveFiltersToDatabase(focused);
    } else if (isDemoMode) {
      localStorage.setItem(
        "demoActiveFilters",
        JSON.stringify(Array.from(focused))
      );
    }
  };

  const handleJumpToTask = (task: TaskCard) => {
    // Ensure tag filter and due-soon filter allow this task to be visible
    const tagKey = task.tag ?? "unassigned";
    if (!activeFilters.has(tagKey)) {
      setActiveFilters((prev) => new Set([...prev, tagKey]));
    }
    if (dueSoonOnly && !isTaskDueSoon(task)) {
      setDueSoonOnly(false);
    }
    if (hiddenColumns.has(task.status_column)) {
      setHiddenColumns((prev) => {
        const next = new Set(prev);
        next.delete(task.status_column);
        return next;
      });
    }
    setSelectedTaskId(task.id);
    setFocusedColumn(task.status_column);
    handleSelectMobileColumn(task.status_column);

    setTimeout(() => {
      const cardEl = document.querySelector<HTMLElement>(
        `[data-card-id="${task.id}"]`
      );
      cardEl?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
  };

  const toggleArchiveView = () => {
    setShowArchivedTasks(!showArchivedTasks);
  };

  const toggleColumnVisibility = (columnId: string) => {
    setHiddenColumns(prev => {
      const newHidden = new Set(prev);
      if (newHidden.has(columnId)) {
        newHidden.delete(columnId);
      } else {
        newHidden.add(columnId);
      }
      return newHidden;
    });
  };

  // Get count of archived tasks for display
  const getArchivedTasksCount = () => {
    return optimisticCards.filter(
      (card) =>
        card.status_column === "done" &&
        card.archived &&
        !card.parentId &&
        (card.tag === null || card.tag === undefined
          ? activeFilters.has("unassigned")
          : activeFilters.has(card.tag))
    ).length;
  };

  const totalTaskCount = optimisticCards.length;
  const doneCount = getColumnCards("done").length;
  const doingCount = getColumnCards("doing").length;
  const waitingCount = getColumnCards("waiting").length;
  const dueSoonCount = optimisticCards.filter(
    (card) => !card.parentId && isTaskDueSoon(card)
  ).length;
  const overdueCount = optimisticCards.filter(
    (card) => !card.parentId && isTaskOverdue(card)
  ).length;
  const completionPercentage =
    totalTaskCount > 0 ? Math.round((doneCount / totalTaskCount) * 100) : 0;
  const archivedCount = getArchivedTasksCount();
  const visibleColumns = columns.filter((column) => !hiddenColumns.has(column.id));
  const boardBottomPadding = "pb-24 sm:pb-16";

  const handleSelectMobileColumn = (columnId: "tasks" | "waiting" | "doing" | "done") => {
    setActiveMobileColumn(columnId);
    const container = boardScrollRef.current;
    if (!container) return;
    const targetEl = container.querySelector<HTMLElement>(
      `[data-column="${columnId}"]`
    );
    targetEl?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  const handleBoardScroll = () => {
    const container = boardScrollRef.current;
    if (!container) return;
    const containerCenter = container.scrollLeft + container.clientWidth / 2;
    let closestId: "tasks" | "waiting" | "doing" | "done" | null = null;
    let minDist = Infinity;

    visibleColumns.forEach((col) => {
      const el = container.querySelector<HTMLElement>(`[data-column="${col.id}"]`);
      if (!el) return;
      const elCenter = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(elCenter - containerCenter);
      if (dist < minDist) {
        minDist = dist;
        closestId = col.id;
      }
    });

    if (closestId && closestId !== activeMobileColumn) {
      setActiveMobileColumn(closestId);
    }
  };

  const handleEditTagLabel = (tagKey: string) => {
    setEditingTagKey(tagKey);
    setEditingTagLabel(tagConfig[tagKey]?.label || "");
    setEditingTagColor(tagConfig[tagKey]?.color || "#000000");
  };

  const handleSaveTagLabel = async (tagKey: string) => {
    if (editingTagLabel.trim()) {
      const newTagConfig = {
        ...tagConfig,
        [tagKey]: {
          ...tagConfig[tagKey],
          label: editingTagLabel.trim(),
        },
      };

      setTagConfig(newTagConfig);

      if (user) {
        try {
          await fetch('/api/user-preferences', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ tagConfig: newTagConfig }),
          });
        } catch (error) {
          console.error('Failed to save tag configuration:', error);
        }
      } else if (isDemoMode) {
        localStorage.setItem("demoTagConfig", JSON.stringify(newTagConfig));
      }
    }
    setEditingTagKey(null);
    setEditingTagLabel("");
    setEditingTagColor("");
  };

  const handleEditingTagColorChange = (color: string) => {
    setEditingTagColor(color);
  };

  const handleSaveTagColor = async (tagKey: string, color: string) => {
    const newTagConfig = {
      ...tagConfig,
      [tagKey]: {
        ...tagConfig[tagKey],
        color: color,
        bgColor: color,
      },
    };

    setTagConfig(newTagConfig);

    if (user) {
      try {
        await fetch('/api/user-preferences', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ tagConfig: newTagConfig }),
        });
      } catch (error) {
        console.error('Failed to save tag configuration:', error);
      }
    } else if (isDemoMode) {
      localStorage.setItem("demoTagConfig", JSON.stringify(newTagConfig));
    }
  };

  const handleCancelTagEdit = () => {
    setEditingTagKey(null);
    setEditingTagLabel("");
    setEditingTagColor("");
  };

  const handleCardDragOver = (e: React.DragEvent, targetCardId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOverCard(true);
    setDragOverCard(targetCardId);
  };

  const handleCardDragLeave = (e: React.DragEvent, _targetCardId: string) => {
    e.preventDefault();
    e.stopPropagation();
    // Only clear if we're actually leaving this specific card
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOverCard(false);
      setDragOverCard(null);
    }
  };

  const handleDropOnCard = async (e: React.DragEvent, targetCardId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!draggedCard) return;

    const draggedCardData = optimisticCards.find(
      (c: TaskCard) => c.id === draggedCard
    );
    const targetCardData = optimisticCards.find(
      (c: TaskCard) => c.id === targetCardId
    );

    if (!draggedCardData || !targetCardData) return;

    const updatedFields = buildSubtaskDropUpdates(
      optimisticCards,
      draggedCard,
      targetCardId
    );

    if (!updatedFields) {
      setDragOverCard(null);
      setDraggedCard(null);
      return;
    }

    // Use optimistic updates for all modes
    updateTask(draggedCard, updatedFields);

    setDragOverCard(null);
    setDraggedCard(null);
    setIsDragOverCard(false);
  };

  const handleAddSubtask = useCallback(
    (parentId: string) => {
      const parentCard = optimisticCards.find(
        (c: TaskCard) => c.id === parentId
      );
      if (!parentCard) return;

      const newSubtaskData = {
        content: "New subtask...",
        status_column: parentCard.status_column,
        tag: parentCard.tag,
        parentId: parentId,
        isCollapsed: false,
      };

      addTask(newSubtaskData);
      if (typeof window !== "undefined" && window.markOnboardingComplete) {
        window.markOnboardingComplete("add_subtask");
      }
    },
    [optimisticCards, addTask]
  );

  const handleDirectAiSubtasks = useCallback(
    async (parentId: string) => {
      const parentCard = optimisticCards.find(
        (c: TaskCard) => c.id === parentId
      );
      if (!parentCard) return;

      setAiLoadingTaskId(parentId);

      const createSubtasks = (subtasks: string[]) => {
        subtasks.forEach((subtaskContent) => {
          addTask({
            content: subtaskContent,
            status_column: parentCard.status_column,
            tag: parentCard.tag,
            parentId: parentId,
            isCollapsed: false,
          });
        });
        if (typeof window !== "undefined" && window.markOnboardingComplete) {
          window.markOnboardingComplete("use_ai");
        }
      };

      try {
        const response = await fetch("/api/ai/breakdown-task", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ taskContent: parentCard.content }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to generate subtasks");
        }

        const subtasks: string[] = data.subtasks?.length >= 2
          ? data.subtasks
          : ["Research and plan", "Execute the main work", "Review and wrap up"];

        createSubtasks(subtasks);

      } catch (error) {
        console.error("AI breakdown error:", error);
        // Graceful fallback — always create subtasks so the user gets value
        createSubtasks([
          "Break this into smaller pieces",
          "Work through it step by step",
          "Review when done",
        ]);
      } finally {
        setAiLoadingTaskId(null);
      }
    },
    [optimisticCards, addTask]
  );

  const handleConvertToTask = (cardId: string) => {
    // Use optimistic updates for all modes
    updateTask(cardId, { parentId: null });
  };

  const handleToggleCollapse = (cardId: string) => {
    // Use optimistic updates for all modes
    const card = optimisticCards.find((c: TaskCard) => c.id === cardId);
    if (card) {
      updateTask(cardId, { isCollapsed: !card.isCollapsed });
    }
  };

  const importGuestBoardToAccount = async (): Promise<number> => {
    if (!user) return 0;

    try {
      const savedGuestBoardRaw = localStorage.getItem(GUEST_BOARD_STORAGE_KEY);
      const userDemoTasksRaw = localStorage.getItem("userDemoTasks");
      const demoTaskModifications = JSON.parse(
        localStorage.getItem("demoTaskModifications") || "{}"
      );

      let sourceTasks: TaskCard[] = [];
      if (savedGuestBoardRaw) {
        const parsed = JSON.parse(savedGuestBoardRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          sourceTasks = parsed;
        }
      }

      if (sourceTasks.length === 0 && userDemoTasksRaw) {
        const parsed = JSON.parse(userDemoTasksRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          sourceTasks = parsed;
        }
      }

      if (sourceTasks.length === 0) return 0;

      // Import root tasks only cleanly to avoid dangling demo parent IDs
      const rootTasks = sourceTasks.filter((t) => !t.parentId);
      const seen = new Set<string>();

      let importedCount = 0;
      for (const task of rootTasks) {
        const content = (task.content || "").trim();
        if (!content || seen.has(`${task.status_column}:${content}`)) continue;
        seen.add(`${task.status_column}:${content}`);

        const modifications = demoTaskModifications[task.id];
        addTask({
          content,
          status_column: task.status_column,
          tag: modifications?.tag !== undefined ? modifications.tag : task.tag,
          position: task.position,
          client_visible: task.client_visible,
          is_milestone: task.is_milestone,
          due_date: task.due_date,
        });
        importedCount += 1;
      }

      return importedCount;
    } catch (error) {
      console.error("Error importing guest tasks:", error);
      return 0;
    }
  };

  const importDemoTagConfig = async () => {
    if (!user) return;

    try {
      // Import demo tag configurations and active filters if they exist
      const demoTagConfigStr = localStorage.getItem("demoTagConfig");
      const demoActiveFiltersStr = localStorage.getItem("demoActiveFilters");
      
      if (demoTagConfigStr || demoActiveFiltersStr) {
        const requestBody: Record<string, unknown> = {};

        if (demoTagConfigStr) {
          const parsed = JSON.parse(demoTagConfigStr);
          requestBody.tagConfig = normalizeTagConfig(parsed);
        }
        
        if (demoActiveFiltersStr) {
          requestBody.activeFilters = JSON.parse(demoActiveFiltersStr);
        }
        
        // Save demo preferences to database
        await fetch('/api/user-preferences', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });
        
      }
    } catch (error) {
      console.error("Failed to import demo tag configurations:", error);
    }
  };

  const clearDemoData = async () => {
    localStorage.removeItem(GUEST_BOARD_STORAGE_KEY);
    localStorage.removeItem(GUEST_EDITS_COUNT_KEY);
    localStorage.removeItem("demoTask");
    localStorage.removeItem("userDemoTasks");
    localStorage.removeItem("demoTagConfig");
    localStorage.removeItem("demoActiveFilters");
    localStorage.removeItem("demoTaskModifications");
    localStorage.removeItem("demoActionsCount");
    localStorage.removeItem("demoTasksCreatedCount");
    localStorage.removeItem("tutorialCompleted");

    setDemoTasksCount(0);
    setGuestEditsCount(0);
  };

  // Check if user already has saved preferences in database
  const loadUserPreferences = async (): Promise<{ hasPreferences: boolean; tagConfig?: Record<string, unknown>; activeFilters?: string[] }> => {
    if (!user) return { hasPreferences: false };

    try {
      const response = await fetch('/api/user-preferences');
      if (response.ok) {
        const data = await response.json();
        if (data.tagConfig) setTagConfig(normalizeTagConfig(data.tagConfig));
        if (data.activeFilters && data.activeFilters.length > 0) setActiveFilters(new Set(data.activeFilters));

        // Load paid-feature settings
        clientSettings.loadSettings(data);

        return {
          hasPreferences: data.hasPreferences === true,
          tagConfig: data.tagConfig ? normalizeTagConfig(data.tagConfig) : undefined,
          activeFilters: data.activeFilters,
        };
      }
      return { hasPreferences: false };
    } catch (error) {
      console.error('Failed to load user preferences:', error);
      return { hasPreferences: false };
    }
  };

  // Demo mode initialization and auth check
  useEffect(() => {
    const initializeAuth = async () => {
      if (user) {
        setIsDemoMode(false);
        guestBoardHydratedRef.current = false;
        setIsLoading(true);

        try {
          const [{ hasPreferences: hasExistingPreferences }, remoteResult] =
            await Promise.all([
              loadUserPreferences(),
              loadTasksFromSupabase(user.id),
            ]);

          const remoteTasks =
            remoteResult.success && remoteResult.tasks ? remoteResult.tasks : [];

          if (remoteTasks.length > 0) {
            setTasksFromExternal(remoteTasks);
          } else {
            // Brand-new or empty account: migrate guest edits seamlessly if present
            const hadGuestEdits =
              parseInt(localStorage.getItem(GUEST_EDITS_COUNT_KEY) || "0", 10) > 0;
            if (hadGuestEdits || !hasExistingPreferences) {
              const imported = await importGuestBoardToAccount();
              if (!hasExistingPreferences) {
                await importDemoTagConfig();
              }
              if (imported > 0) {
                await forceSync();
                toast.success("Board saved to your Google account!", {
                  description: `Transferred ${imported} ${imported === 1 ? "task" : "tasks"} so everything stays synced.`,
                  duration: 4500,
                });
              }
            }
          }

          await clearDemoData();

          const hasShownOnboarding = localStorage.getItem(
            `onboarding-${user.id}`
          );
          if (!hasShownOnboarding) {
            setIsNewUser(true);
          }
        } catch (error) {
          console.error("Error during auth initialization:", error);
        } finally {
          setIsLoading(false);
        }
      } else if (!authLoading) {
        setIsDemoMode(true);

        const savedDemoTagConfig = localStorage.getItem("demoTagConfig");
        const savedDemoActiveFilters = localStorage.getItem("demoActiveFilters");

        if (savedDemoTagConfig) {
          try {
            const parsed = JSON.parse(savedDemoTagConfig);
            setTagConfig(normalizeTagConfig(parsed));
          } catch (error) {
            console.error("Failed to parse saved demo tag config", error);
            setTagConfig(buildDefaultTagConfig());
          }
        } else {
          setTagConfig(buildDefaultTagConfig());
        }

        if (savedDemoActiveFilters) {
          try {
            const parsed = JSON.parse(savedDemoActiveFilters);
            if (parsed.length > 0) setActiveFilters(new Set(parsed));
          } catch (error) {
            console.error("Failed to parse saved demo active filters", error);
          }
        }

        const existingDemoTasks = JSON.parse(
          localStorage.getItem("userDemoTasks") || "[]"
        );
        setDemoTasksCount(existingDemoTasks.length);

        const savedEditsCount = parseInt(
          localStorage.getItem(GUEST_EDITS_COUNT_KEY) || "0",
          10
        );
        setGuestEditsCount(Number.isFinite(savedEditsCount) ? savedEditsCount : 0);

        const hasVisitedBefore = localStorage.getItem("hasVisitedBefore");
        const hasCreatedTask = localStorage.getItem("hasCreatedTask");
        if (!hasVisitedBefore) {
          onboarding.setShowWelcomeModal(true);
          localStorage.setItem("hasVisitedBefore", "true");
        }
        setIsFirstUse(!hasCreatedTask);

        // Restore saved guest snapshot if present so refreshes don't wipe guest work
        const savedGuestBoardRaw = localStorage.getItem(GUEST_BOARD_STORAGE_KEY);
        let restored = false;
        if (savedGuestBoardRaw) {
          try {
            const parsed = JSON.parse(savedGuestBoardRaw);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setTasksFromExternal(parsed);
              restored = true;
            }
          } catch {
            // Fall through to default demo data
          }
        }

        if (!restored) {
          loadDemoData(demoSet);
        }
        guestBoardHydratedRef.current = true;
      }
    };

    initializeAuth();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- auth changes intentionally drive this one-shot initialization flow.
  }, [user?.id, authLoading]);

  // Demo mode handlers
  const handleStartTour = () => {
    setShowGuidedTour(true);
  };

  const handleExitDemo = () => {
    window.location.href = "/login";
  };

  const handleStartFresh = () => {
    if (optimisticCards.length > 0) {
      if (isDemoMode) {
        localStorage.removeItem(GUEST_BOARD_STORAGE_KEY);
        localStorage.removeItem(GUEST_EDITS_COUNT_KEY);
        localStorage.removeItem("userDemoTasks");
        localStorage.removeItem("demoTask");
        localStorage.removeItem("demoActionsCount");
        localStorage.removeItem("demoTasksCreatedCount");
        localStorage.removeItem("guidedTourCompleted");
        localStorage.removeItem("guidedTourSkipped");
        localStorage.removeItem("guidedTourCompletedAt");
        localStorage.removeItem("guidedTourSkippedAt");

        optimisticCards.forEach((task) => {
          deleteTask(task.id);
        });

        setDemoTasksCount(0);
        setGuestEditsCount(0);
        setCompletedToday(0);
        setHasShownDemoLimitPrompt(false);
        toast.message("Board cleared", {
          description: "Start fresh — tap + to add your first task.",
        });
      } else {
        if (confirm("This will clear all your tasks. Are you sure?")) {
          optimisticCards.forEach((task) => {
            deleteTask(task.id);
          });
        }
      }
    }
  };

  const handleTourComplete = () => {
    setShowGuidedTour(false);
  };

  const handleTourSkip = () => {
    setShowGuidedTour(false);
  };

  return (
    <main className="min-h-screen bg-surface">
      <div className={`mx-auto max-w-7xl px-3 pt-3 sm:px-6 sm:pt-6 ${boardBottomPadding}`}>
        <CollapsibleHeader
          completedToday={completedToday}
          totalTaskCount={totalTaskCount}
          doingCount={doingCount}
          waitingCount={waitingCount}
          doneCount={doneCount}
          archivedCount={archivedCount}
          visibleColumnsCount={visibleColumns.length}
          completionPercentage={completionPercentage}
          isDemoMode={isDemoMode}
          isSyncing={isSyncing && !isLoading}
          hasError={!!lastSyncError && !isLoading}
          onStartTour={handleStartTour}
          onAddTask={() => handleAddCard("tasks", null)}
        />

        {/* Persistent Guest Save Banner — crystal-clear Google sign-in prompt */}
        {isDemoMode && (
          <DemoBottomBanner
            taskCount={optimisticCards.length}
            completedCount={getColumnCards("done").length}
            unsavedChangesCount={guestEditsCount}
            onStartTour={handleStartTour}
            onExitDemo={handleExitDemo}
            onGoogleSignIn={handlePromptGoogleSignIn}
            onStartFresh={handleStartFresh}
          />
        )}

        {/* Board Utility Row: Quick Search (⌘K), Templates, Share Client Update */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 sm:mb-3">
          <button
            type="button"
            onClick={() => setCommandSearchOpen(true)}
            className="inline-flex h-9 min-w-[140px] flex-1 items-center justify-between gap-2 rounded-md border border-border bg-card px-3 text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground sm:max-w-xs"
            aria-label="Search tasks and commands">
            <span className="inline-flex items-center gap-2 truncate">
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Search tasks…</span>
            </span>
            <kbd className="hidden rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-block">
              ⌘K
            </kbd>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onboarding.setShowTemplateDialog(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
              <span>Templates</span>
            </button>
            <button
              type="button"
              data-client-share-trigger="true"
              onClick={() => {
                setShowShareDialog(true);
                emitCompleteOnboardingQuest("client_workflow");
              }}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary sm:text-sm"
              title="Share a read-only client page">
              <Share2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>Share Client Update</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900/60 dark:bg-red-950/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                <span className="text-sm text-red-800 dark:text-red-200">{error}</span>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-sm text-red-600 hover:text-red-800">
                Dismiss
              </button>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-4">
              <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-[var(--brand)]"></div>
              <span className="text-lg font-medium text-muted-foreground">
                Grabbing your stuff...
              </span>
            </div>
          </div>
        )}

        {/* Keyboard shortcuts are hidden but still functional */}

        <BoardFilters
          columns={columns}
          tagConfig={tagConfig}
          activeFilters={activeFilters}
          allTasks={optimisticCards}
          dueSoonOnly={dueSoonOnly}
          dueSoonCount={dueSoonCount}
          overdueCount={overdueCount}
          editingTagKey={editingTagKey}
          editingTagLabel={editingTagLabel}
          editingTagColor={editingTagColor}
          showCreateFilter={showCreateFilter}
          newFilterLabel={newFilterLabel}
          hiddenColumns={hiddenColumns}
          onToggleFilter={toggleFilter}
          onToggleDueSoon={() => setDueSoonOnly((v) => !v)}
          onResetFilters={handleResetFilters}
          onEditTagLabel={handleEditTagLabel}
          onEditingTagLabelChange={setEditingTagLabel}
          onEditingTagColorChange={handleEditingTagColorChange}
          onSaveTagLabel={handleSaveTagLabel}
          onSaveTagColor={handleSaveTagColor}
          onCancelTagEdit={handleCancelTagEdit}
          onDeleteFilter={handleDeleteFilter}
          onShowCreateFilterChange={setShowCreateFilter}
          onNewFilterLabelChange={setNewFilterLabel}
          onCreateFilter={handleCreateFilter}
          onToggleColumnVisibility={toggleColumnVisibility}
        />

        {/* Mobile Column Switcher — makes all 4 columns discoverable & tappable */}
        <div
          className="sticky top-1 z-20 mb-3 -mx-1 overflow-x-auto bg-surface/95 px-1 py-1.5 backdrop-blur-sm md:hidden"
          role="tablist"
          aria-label="Board columns">
          <div className="flex w-max min-w-full items-center gap-1.5">
            {visibleColumns.map((column) => {
              const count = getColumnCards(column.id).length;
              const isActive = activeMobileColumn === column.id;
              return (
                <button
                  key={column.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectMobileColumn(column.id)}
                  className={`flex h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "border border-border bg-card text-muted-foreground"
                  }`}>
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ background: getColumnAccent(column.id) }}
                  />
                  <span>{column.title}</span>
                  <span className="tabular-nums opacity-75">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          ref={boardScrollRef}
          onScroll={handleBoardScroll}
          className={`-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-3 pr-4 md:mx-0 md:grid md:gap-6 md:overflow-visible md:px-0 md:pb-0 ${
            (() => {
              switch (visibleColumns.length) {
                case 1:
                  return "md:grid-cols-1";
                case 2:
                  return "md:grid-cols-2";
                case 3:
                  return "md:grid-cols-3";
                case 4:
                  return "md:grid-cols-4";
                default:
                  return "md:grid-cols-4";
              }
            })()
          }`}
          role="region"
          aria-label="Task board columns">
          {visibleColumns.map((column) => (
            <BoardColumn
              key={column.id}
              column={column}
              columnCards={getColumnCards(column.id)}
              optimisticCards={optimisticCards}
              tagConfig={tagConfig}
              isFirstUse={isFirstUse}
              showArchivedTasks={showArchivedTasks}
              archivedTasksCount={archivedCount}
              draggedCard={draggedCard}
              dragOverColumn={dragOverColumn}
              dragOverPosition={dragOverPosition}
              isDragOverCard={isDragOverCard}
              focusedColumn={focusedColumn}
              selectedTaskId={selectedTaskId}
              dragOverCard={dragOverCard}
              aiLoadingTaskId={aiLoadingTaskId}
              onFocusColumn={setFocusedColumn}
              onDragOverColumn={handleDragOver}
              onDragLeaveColumn={handleDragLeave}
              onDropColumn={handleDrop}
              onAddTask={handleAddCard}
              onShowTemplates={() => onboarding.setShowTemplateDialog(true)}
              onToggleColumnVisibility={toggleColumnVisibility}
              onToggleArchiveView={toggleArchiveView}
              onUpdateCard={handleUpdateCard}
              onDeleteCard={handleDeleteCard}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onSelectTask={setSelectedTaskId}
              onCopyTask={handleCopyTask}
              onMoveTaskUp={handleMoveTaskUp}
              onMoveTaskDown={handleMoveTaskDown}
              onMoveToColumn={handleMoveTaskToColumn}
              onUpdateTag={handleUpdateTag}
              onCardDragOver={handleCardDragOver}
              onCardDragLeave={handleCardDragLeave}
              onDropOnCard={handleDropOnCard}
              onAddSubtask={handleAddSubtask}
              onAddAiSubtasks={handleDirectAiSubtasks}
              onConvertToTask={handleConvertToTask}
              onToggleCollapse={handleToggleCollapse}
              onArchiveTask={handleArchiveTask}
              onUnarchiveTask={handleUnarchiveTask}
              onToggleClientVisible={handleToggleClientVisible}
              onToggleWaitingOnClient={handleToggleWaitingOnClient}
              onUpdateClientRequest={handleUpdateClientRequest}
              onAddGoogleDriveLink={handleAddGoogleDriveLink}
              onToggleMilestone={handleToggleMilestone}
              onSetDueDate={handleSetDueDate}
            />
          ))}
        </div>
        {/* Celebration Overlay (hidden during guided tour) */}
        {!showGuidedTour && showCelebration && (
          <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center px-4">
            <div className="celebration-message rounded-full bg-[var(--brand)] px-6 py-3 text-center text-xl font-bold text-[var(--brand-foreground)] shadow-2xl sm:px-8 sm:py-4 sm:text-3xl">
              {celebrationMessage}
            </div>
          </div>
        )}

        {/* Confetti */}
        {confetti.map((piece) => (
          <div
            key={piece.id}
            className="fixed pointer-events-none z-40 w-3 h-3 animate-ping"
            style={{
              left: `${piece.x}%`,
              top: `${piece.y}%`,
              backgroundColor: piece.color,
              animationDuration: "2s",
              animationDelay: `${piece.delay}s`,
            }}
          />
        ))}

        {/* Floating Action Button (FAB) - Mobile only (bottom-right; quests pill sits bottom-left) */}
        <div className="fixed bottom-4 right-4 z-40 md:hidden">
          <button
            type="button"
            onClick={() => handleAddCard(activeMobileColumn, null)}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-foreground text-background shadow-xl transition-transform hover:opacity-90 active:scale-95 touch-manipulation"
            aria-label="Add new task"
            title="Add new task">
            <Plus className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Delete this task?
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this task? You&apos;ll also get an
              instant Undo button right after in case you change your mind.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-between">
            <Button
              variant="outline"
              onClick={cancelDeleteCard}
              className="mt-2 sm:mt-0">
              Keep it
            </Button>
            <Button variant="destructive" onClick={confirmDeleteCard}>
              Yes, remove it
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Filter Confirmation Dialog */}
      <Dialog
        open={deleteFilterDialogOpen}
        onOpenChange={setDeleteFilterDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Delete this filter?
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "
              {filterToDelete &&
                tagConfig[filterToDelete]?.label}
              "? All tasks with this filter will be moved to "No Category". This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-between">
            <Button
              variant="outline"
              onClick={cancelDeleteFilter}
              className="mt-2 sm:mt-0">
              Keep it
            </Button>
            <Button variant="destructive" onClick={confirmDeleteFilter}>
              Yes, delete it
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sign In Prompt Dialog */}
      <Dialog open={showSignInPrompt} onOpenChange={setShowSignInPrompt}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-[var(--brand)]" />
              Save your board with Google
            </DialogTitle>
            <DialogDescription>
              You&apos;ve been actively updating your board! Sign in with Google so your tasks transfer automatically, stay saved permanently, and earn +75 XP.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:justify-between">
            <Button
              variant="outline"
              onClick={() => setShowSignInPrompt(false)}
              className="mt-2 sm:mt-0">
              Keep previewing
            </Button>
            <Button
              onClick={handlePromptGoogleSignIn}
              className="bg-foreground text-background hover:opacity-90">
              Continue with Google (+75 XP)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Guided Tour (available in all modes) */}
      <GuidedTour
        isActive={showGuidedTour}
        onComplete={handleTourComplete}
        onSkip={handleTourSkip}
        onAddTask={handleAddCard}
      />

      {/* Welcome Modal for first-time visitors */}
      {onboarding.showWelcomeModal && (
        <WelcomeModal
          onClose={() => onboarding.setShowWelcomeModal(false)}
          onStartWithTemplate={onboarding.handleStartWithTemplate}
          onStartFromScratch={onboarding.handleStartFromScratch}
          onSignInWithGoogle={handlePromptGoogleSignIn}
        />
      )}

      {/* Template Tasks Dialog */}
      <TemplateTasksDialog
        open={onboarding.showTemplateDialog}
        onOpenChange={onboarding.setShowTemplateDialog}
        onLoadTemplate={onboarding.handleLoadTemplate}
      />

      {/* Gamified Onboarding Quests & XP */}
      <OnboardingChecklist
        onSignInWithGoogle={handlePromptGoogleSignIn}
        onShowTemplates={() => onboarding.setShowTemplateDialog(true)}
      />

      {/* Command Palette / Quick Search (⌘K) */}
      <CommandSearchDialog
        open={commandSearchOpen}
        onOpenChange={setCommandSearchOpen}
        tasks={optimisticCards}
        columns={columns}
        tagConfig={tagConfig}
        dueSoonOnly={dueSoonOnly}
        onSelectTask={handleJumpToTask}
        onAddTask={() => handleAddCard(activeMobileColumn, null)}
        onToggleDueSoon={() => setDueSoonOnly((v) => !v)}
        onFocusTag={handleFocusSingleTag}
        onOpenShareDialog={() => {
          setShowShareDialog(true);
          emitCompleteOnboardingQuest("client_workflow");
        }}
        onOpenTemplates={() => onboarding.setShowTemplateDialog(true)}
      />

      {/* Share Client Update Dialog */}
      <ShareClientDialog
        open={showShareDialog}
        onOpenChange={setShowShareDialog}
        tagConfig={tagConfig}
        optimisticCards={optimisticCards}
        userId={user?.id}
        onSignInWithGoogle={handlePromptGoogleSignIn}
        clientSettings={{
          clientPageTitle: clientSettings.settings.clientPageTitle,
          clientPageLogoUrl: clientSettings.settings.clientPageLogoUrl,
          clientPageAccentColor: clientSettings.settings.clientPageAccentColor,
          clientPagePin: clientSettings.settings.clientPagePin,
          clientPageIntro: clientSettings.settings.clientPageIntro,
          clientPageContactUrl: clientSettings.settings.clientPageContactUrl,
        }}
        onUpdateClientSetting={(key, value) => {
          if (key === 'clientPageTitle') clientSettings.setClientPageTitle(value);
          if (key === 'clientPageLogoUrl') clientSettings.setClientPageLogoUrl(value);
          if (key === 'clientPageAccentColor') clientSettings.setClientPageAccentColor(value);
          if (key === 'clientPagePin') clientSettings.setClientPagePin(value);
          if (key === 'clientPageIntro') clientSettings.setClientPageIntro(value);
          if (key === 'clientPageContactUrl') clientSettings.setClientPageContactUrl(value);
        }}
        onSaveTagColor={handleSaveTagColor}
      />

      {/* Footer credit */}
      {!isDemoMode && (
        <footer className="fixed bottom-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-sm border-t border-border py-2">
          <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground/60">
            <span>free &amp; open source tool by</span>
            <a
              href="https://olliemicek.com?utm_source=blendlines"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium hover:text-foreground/80 transition-colors">
              Ollie Micek
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium hover:text-foreground/80 transition-colors">
              <GitHubIcon className="h-3 w-3" />
              <span>GitHub</span>
            </a>
          </div>
        </footer>
      )}

    </main>
  );
}
