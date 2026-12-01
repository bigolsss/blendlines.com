import { TaskCard } from "@/types/task";
import { OptimisticOperation } from "@/hooks/use-optimistic-tasks";

export function saveToLocalStorage(
  tasks: TaskCard[],
  operations: OptimisticOperation[],
  userId?: string
) {
  if (typeof localStorage !== "undefined" && userId) {
    try {
      localStorage.setItem(`tasks_${userId}`, JSON.stringify(tasks));
      localStorage.setItem(
        `operations_${userId}`,
        JSON.stringify(operations)
      );
    } catch (error) {
      console.error("Failed to save to localStorage:", error);
    }
  }
}

export function loadFromLocalStorage(
  userId?: string,
  operationQueueRef?: React.MutableRefObject<OptimisticOperation[]>
) {
  if (typeof localStorage !== "undefined" && userId) {
    try {
      const savedTasks = localStorage.getItem(`tasks_${userId}`);
      const savedOperations = localStorage.getItem(`operations_${userId}`);

      if (savedTasks) {
        const tasks = JSON.parse(savedTasks);
        return { tasks, operations: null };
      }

      if (savedOperations && operationQueueRef) {
        const operations = JSON.parse(savedOperations);
        operationQueueRef.current = operations;
        return { tasks: null, operations };
      }

      return { tasks: null, operations: null };
    } catch (error) {
      console.error("Failed to load from localStorage:", error);
      return { tasks: null, operations: null };
    }
  }

  return { tasks: null, operations: null };
}
