"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { TaskCard } from "@/types/task";
import { DEMO_SETS } from "./constants/demo-tasks";
import { saveToLocalStorage, loadFromLocalStorage } from "@/utils/local-storage";
import { remapTempIdsInTasks } from "@/lib/supabase-sync-helpers";

export interface OptimisticOperation {
  opKey?: string;
  id: string;
  type: "create" | "update" | "delete";
  payload: Partial<TaskCard> & { id?: string };
  timestamp: number;
  retryCount: number;
}

interface SyncResultItem {
  type: "create" | "update" | "delete";
  id: string;
  realId?: string;
}

interface SyncResult {
  success: boolean;
  results?: Array<SyncResultItem | null>;
  error?: string;
}

interface UseOptimisticTasksOptions {
  onSync?: (
    operations: OptimisticOperation[],
    userId?: string
  ) => Promise<SyncResult | void>;
  maxRetries?: number;
  debounceMs?: number;
  userId?: string;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function useOptimisticTasks(
  initialTasks: TaskCard[] = [],
  options: UseOptimisticTasksOptions = {}
) {
  const { onSync, maxRetries = 3, debounceMs = 400 } = options;

  const [tasks, setTasks] = useState<TaskCard[]>(initialTasks);
  const [, setPendingOperations] = useState<OptimisticOperation[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const operationQueueRef = useRef<OptimisticOperation[]>([]);
  const lastKnownUserIdRef = useRef<string | undefined>(options.userId);
  const tasksRef = useRef<TaskCard[]>(tasks);
  const isSyncingRef = useRef(false);
  const opCounterRef = useRef(0);
  const syncOperationsRef = useRef<() => Promise<void>>(async () => {});

  // Always keep refs fresh so debounced timers never read stale closures
  tasksRef.current = tasks;
  if (options.userId) {
    lastKnownUserIdRef.current = options.userId;
  }

  const nextOpKey = useCallback(() => {
    opCounterRef.current += 1;
    return `op_${Date.now()}_${opCounterRef.current}`;
  }, []);

  const generateTempId = useCallback(() => {
    return `temp_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
  }, []);

  // Schedule background sync with smart debouncing (always calls latest syncOperationsRef)
  const scheduleSync = useCallback(() => {
    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
    }

    const hasHighPriorityOps = operationQueueRef.current.some(
      (op) => op.type === "delete" || op.retryCount > 0
    );
    const delay = hasHighPriorityOps ? 150 : debounceMs;

    syncTimeoutRef.current = setTimeout(() => {
      void syncOperationsRef.current();
    }, delay);
  }, [debounceMs]);

  const syncOperations = useCallback(async () => {
    const effectiveUserId = options.userId || lastKnownUserIdRef.current;

    if (
      !onSync ||
      operationQueueRef.current.length === 0 ||
      isSyncingRef.current ||
      !effectiveUserId ||
      !isOnline
    ) {
      return;
    }

    isSyncingRef.current = true;
    setIsSyncing(true);
    setLastSyncError(null);

    const batch = [...operationQueueRef.current];
    const batchKeys = new Set(batch.map((op) => op.opKey));

    try {
      const result = await onSync(batch, effectiveUserId);

      // Build tempId -> realId lookup map from create results
      const tempToRealMap: Record<string, string> = {};
      if (result?.results) {
        result.results.forEach((syncResult) => {
          if (
            syncResult &&
            syncResult.type === "create" &&
            syncResult.realId &&
            syncResult.id.startsWith("temp_")
          ) {
            tempToRealMap[syncResult.id] = syncResult.realId;
          }
        });
      }

      // Replace temp IDs on both task.id and subtask.parentId in local state
      if (Object.keys(tempToRealMap).length > 0) {
        setTasks((prevTasks) => {
          const updated = remapTempIdsInTasks(prevTasks, tempToRealMap);
          tasksRef.current = updated;
          return updated;
        });
      }

      // Remove ONLY the operations that were in this batch (keep any newly arrived ops!)
      // and remap any remaining queued operations that referenced a newly created temp ID.
      const remainingOps = operationQueueRef.current
        .filter((op) => !batchKeys.has(op.opKey))
        .map((op) => {
          const nextId = tempToRealMap[op.id] || op.id;
          const nextParentId =
            op.payload.parentId && tempToRealMap[op.payload.parentId]
              ? tempToRealMap[op.payload.parentId]
              : op.payload.parentId;

          if (nextId === op.id && nextParentId === op.payload.parentId) {
            return op;
          }
          return {
            ...op,
            id: nextId,
            payload: {
              ...op.payload,
              ...(nextParentId !== undefined ? { parentId: nextParentId } : {}),
            },
          };
        });

      operationQueueRef.current = remainingOps;
      setPendingOperations(remainingOps);
      saveToLocalStorage(tasksRef.current, remainingOps, effectiveUserId);
    } catch (error) {
      console.error("Sync failed:", error);
      setLastSyncError(error instanceof Error ? error.message : "Sync failed");

      // Increment retryCount only on the failed batch, preserve any newer ops
      const retriedBatch = batch
        .map((op) => ({ ...op, retryCount: op.retryCount + 1 }))
        .filter((op) => op.retryCount < maxRetries);

      const newerOps = operationQueueRef.current.filter(
        (op) => !batchKeys.has(op.opKey)
      );

      operationQueueRef.current = [...retriedBatch, ...newerOps];
      setPendingOperations(operationQueueRef.current);

      if (operationQueueRef.current.length > 0) {
        setTimeout(() => {
          void syncOperationsRef.current();
        }, 2000);
      }
    } finally {
      isSyncingRef.current = false;
      setIsSyncing(false);

      // If new operations arrived while we were syncing, flush them promptly
      if (operationQueueRef.current.length > 0 && !lastSyncError) {
        scheduleSync();
      }
    }
  }, [onSync, maxRetries, options.userId, isOnline, scheduleSync, lastSyncError]);

  syncOperationsRef.current = syncOperations;

  // Add task with optimistic update
  const addTask = useCallback(
    (taskData: Omit<TaskCard, "id">) => {
      const tempId = generateTempId();
      const optimisticTask: TaskCard = {
        ...taskData,
        id: tempId,
      };

      const nextTasks = [...tasksRef.current, optimisticTask];
      tasksRef.current = nextTasks;
      setTasks(nextTasks);

      const operation: OptimisticOperation = {
        opKey: nextOpKey(),
        id: tempId,
        type: "create",
        payload: taskData,
        timestamp: Date.now(),
        retryCount: 0,
      };

      operationQueueRef.current.push(operation);
      saveToLocalStorage(nextTasks, operationQueueRef.current, options.userId);
      scheduleSync();

      return tempId;
    },
    [generateTempId, nextOpKey, options.userId, scheduleSync]
  );

  // Update task with optimistic update
  const updateTask = useCallback(
    (taskId: string, updates: Partial<TaskCard>) => {
      const nextTasks = tasksRef.current.map((task) =>
        task.id === taskId ? { ...task, ...updates } : task
      );
      tasksRef.current = nextTasks;
      setTasks(nextTasks);

      const isDemoTask = !UUID_RE.test(taskId) && !taskId.startsWith("temp_");

      if (!isDemoTask) {
        const operation: OptimisticOperation = {
          opKey: nextOpKey(),
          id: taskId,
          type: "update",
          payload: updates,
          timestamp: Date.now(),
          retryCount: 0,
        };
        operationQueueRef.current.push(operation);
        scheduleSync();
      } else if (updates.tag !== undefined) {
        const demoTaskModifications = JSON.parse(
          localStorage.getItem("demoTaskModifications") || "{}"
        );
        demoTaskModifications[taskId] = {
          ...demoTaskModifications[taskId],
          tag: updates.tag,
          timestamp: Date.now(),
        };
        localStorage.setItem(
          "demoTaskModifications",
          JSON.stringify(demoTaskModifications)
        );
      }

      saveToLocalStorage(nextTasks, operationQueueRef.current, options.userId);
      return taskId;
    },
    [nextOpKey, options.userId, scheduleSync]
  );

  // Delete task with optimistic update
  const deleteTask = useCallback(
    (taskId: string) => {
      const nextTasks = tasksRef.current.filter((task) => task.id !== taskId);
      tasksRef.current = nextTasks;
      setTasks(nextTasks);

      const isDemoTask = !UUID_RE.test(taskId) && !taskId.startsWith("temp_");

      if (!isDemoTask) {
        const operation: OptimisticOperation = {
          opKey: nextOpKey(),
          id: taskId,
          type: "delete",
          payload: { id: taskId },
          timestamp: Date.now(),
          retryCount: 0,
        };
        operationQueueRef.current.push(operation);
        scheduleSync();
      }

      saveToLocalStorage(nextTasks, operationQueueRef.current, options.userId);
      return taskId;
    },
    [nextOpKey, options.userId, scheduleSync]
  );

  // Force immediate sync
  const forceSync = useCallback(() => {
    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
    }
    return syncOperationsRef.current();
  }, []);

  // Move task between columns
  const moveTask = useCallback(
    (
      taskId: string,
      newColumn: TaskCard["status_column"],
      position?: number
    ) => {
      const updates: Partial<TaskCard> = {
        status_column: newColumn,
        ...(position !== undefined && { position }),
      };
      return updateTask(taskId, updates);
    },
    [updateTask]
  );

  const replaceTempId = useCallback((tempId: string, realId: string) => {
    setTasks((prev) => {
      const updated = remapTempIdsInTasks(prev, { [tempId]: realId });
      tasksRef.current = updated;
      return updated;
    });
  }, []);

  const setTasksFromExternal = useCallback((newTasks: TaskCard[]) => {
    tasksRef.current = newTasks;
    setTasks(newTasks);
  }, []);

  const loadTasks = useCallback(async () => {
    if (!options.userId) return;

    try {
      const { loadTasksFromSupabase } = await import(
        "@/hooks/use-supabase-sync"
      );
      const result = await loadTasksFromSupabase(options.userId);

      if (result.success && result.tasks) {
        tasksRef.current = result.tasks;
        setTasks(result.tasks);
      } else {
        console.error("Failed to load tasks:", result.error);
      }
    } catch (error) {
      console.error("Error loading tasks:", error);
    }
  }, [options.userId]);

  const updatePositions = useCallback(
    async (updates: Array<{ id: string; position: number }>) => {
      setTasks((prev) => {
        const updated = prev.map((task) => {
          const update = updates.find((u) => u.id === task.id);
          return update ? { ...task, position: update.position } : task;
        });
        tasksRef.current = updated;
        return updated;
      });

      if (options.userId) {
        try {
          const response = await fetch("/api/tasks", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ updates }),
          });

          if (!response.ok) {
            throw new Error("Failed to update positions");
          }
        } catch (error) {
          console.error("Failed to sync position updates:", error);
        }
      }

      return updates;
    },
    [options.userId]
  );

  const loadDemoData = useCallback((demoSet: string = "indie") => {
    const demoTasks: TaskCard[] = [
      ...(DEMO_SETS[demoSet as keyof typeof DEMO_SETS] || DEMO_SETS.indie),
    ];

    const savedDemoTask = localStorage.getItem("demoTask");
    if (savedDemoTask) {
      try {
        const demoTask = JSON.parse(savedDemoTask);
        demoTasks.push(demoTask);
      } catch (error) {
        console.error("Error loading demo task from localStorage:", error);
      }
    }
    tasksRef.current = demoTasks;
    setTasks(demoTasks);
  }, []);

  const getPendingOperations = useCallback(() => {
    return [...operationQueueRef.current];
  }, []);

  // Trigger sync when userId becomes available or changes
  useEffect(() => {
    const oldUserId = lastKnownUserIdRef.current;
    const newUserId = options.userId;
    const userIdChanged = newUserId !== oldUserId;

    if (userIdChanged && typeof localStorage !== "undefined") {
      if (oldUserId && oldUserId !== newUserId) {
        localStorage.removeItem(`tasks_${oldUserId}`);
        localStorage.removeItem(`operations_${oldUserId}`);
      }
    }

    lastKnownUserIdRef.current = newUserId;

    if (newUserId && operationQueueRef.current.length > 0) {
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
      scheduleSync();
    }
  }, [options.userId, scheduleSync]);

  // Online/offline detection
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleOnline = () => {
      setIsOnline(true);
      setLastSyncError(null);

      if (!options.userId) {
        const { tasks: loadedTasks } = loadFromLocalStorage(
          options.userId,
          operationQueueRef
        );
        if (loadedTasks) {
          tasksRef.current = loadedTasks;
          setTasks(loadedTasks);
        }
      }

      if (operationQueueRef.current.length > 0) {
        scheduleSync();
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [options.userId, scheduleSync]);

  useEffect(() => {
    return () => {
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
    };
  }, []);

  return {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    moveTask,
    updatePositions,
    isSyncing,
    lastSyncError,
    isOnline,
    forceSync,
    replaceTempId,
    setTasksFromExternal,
    loadDemoData,
    loadTasks,
    getPendingOperations,
    pendingOperations: operationQueueRef.current,
    saveToLocalStorage,
    loadFromLocalStorage,
  };
}
