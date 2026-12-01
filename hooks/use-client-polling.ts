import { useEffect } from "react";
import type { MutableRefObject } from "react";
import type { TaskCard } from "@/types/task";

interface UseClientPollingOptions {
  userId: string | undefined;
  openRequestCount: number;
  cardsRef: MutableRefObject<TaskCard[]>;
  updateTask: (taskId: string, updates: Partial<TaskCard>) => void;
}

export function useClientPolling({
  userId,
  openRequestCount,
  cardsRef,
  updateTask,
}: UseClientPollingOptions) {
  useEffect(() => {
    if (!userId || openRequestCount === 0) return;

    const poll = async () => {
      const cards = cardsRef.current;
      try {
        const res = await fetch("/api/tasks");
        if (!res.ok) return;
        const { tasks: serverTasks } = (await res.json()) as { tasks: TaskCard[] };

        serverTasks
          .filter((serverTask) => {
            const local = cards.find((c) => c.id === serverTask.id);
            return local && !local.client_responded_at && serverTask.client_responded_at;
          })
          .forEach((serverTask) => {
            updateTask(serverTask.id, {
              client_response: serverTask.client_response,
              client_response_status: serverTask.client_response_status,
              client_responded_at: serverTask.client_responded_at,
            });
          });
      } catch {
        // Polling errors are non-critical — silently ignore
      }
    };

    const interval = setInterval(poll, 30000);
    return () => clearInterval(interval);
  }, [userId, openRequestCount, cardsRef, updateTask]);
}
