import { useState, useCallback } from "react";
import { TaskCard } from "@/types/task";

interface UseOnboardingModalsOptions {
  optimisticCards: TaskCard[];
  deleteTask: (taskId: string) => void;
  handleAddCard: (columnId?: "tasks" | "waiting" | "doing" | "done", tag?: string | null, initialContent?: string) => void;
}

interface UseOnboardingModalsReturn {
  showWelcomeModal: boolean;
  showTemplateDialog: boolean;
  showCongratulationsModal: boolean;
  setShowWelcomeModal: (show: boolean) => void;
  setShowTemplateDialog: (show: boolean) => void;
  setShowCongratulationsModal: (show: boolean) => void;
  handleStartWithTemplate: () => void;
  handleStartFromScratch: () => void;
  handleLoadTemplate: (tasks: Array<{ column: TaskCard["status_column"]; tag?: string; content: string }>) => void;
}

export function useOnboardingModals({
  optimisticCards,
  deleteTask,
  handleAddCard,
}: UseOnboardingModalsOptions): UseOnboardingModalsReturn {
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [showCongratulationsModal, setShowCongratulationsModal] = useState(false);

  const handleStartWithTemplate = useCallback(() => {
    setShowWelcomeModal(false);
    setShowTemplateDialog(true);
  }, []);

  const handleStartFromScratch = useCallback(() => {
    setShowWelcomeModal(false);
  }, []);

  const handleLoadTemplate = useCallback((tasks: Array<{ column: TaskCard["status_column"]; tag?: string; content: string }>) => {
    const tasksToDelete = [...optimisticCards];
    tasksToDelete.forEach((task) => deleteTask(task.id));

    setTimeout(() => {
      tasks.forEach((task, index) => {
        setTimeout(() => {
          handleAddCard(task.column, task.tag, task.content);
        }, index * 150);
      });
    }, 300);

    setShowTemplateDialog(false);
  }, [optimisticCards, deleteTask, handleAddCard]);

  return {
    showWelcomeModal,
    showTemplateDialog,
    showCongratulationsModal,
    setShowWelcomeModal,
    setShowTemplateDialog,
    setShowCongratulationsModal,
    handleStartWithTemplate,
    handleStartFromScratch,
    handleLoadTemplate,
  };
}
