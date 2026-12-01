"use client";

import { Sparkles, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BoardEmptyStateProps {
  isFirstUse: boolean;
  onAddTask: () => void;
  onShowTemplates?: () => void;
  columnTitle?: string;
}

export function BoardEmptyState({
  isFirstUse,
  onAddTask,
  onShowTemplates,
  columnTitle = "this column",
}: BoardEmptyStateProps) {
  if (isFirstUse) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center px-6">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-brand/10 rounded-2xl mb-4 animate-pulse">
          <Sparkles className="w-8 h-8 text-brand" />
        </div>

        <h3 className="text-lg font-bold text-foreground mb-2">
          Your workspace is ready
        </h3>

        <p className="text-sm text-muted-foreground mb-6 max-w-sm">
          Tasks you add will appear here. Start with something small to see how
          the board works.
        </p>

        <div className="flex flex-col gap-3 w-full sm:w-auto max-w-sm">
          {onShowTemplates && (
            <Button
              onClick={onShowTemplates}
              className="w-full bg-brand text-brand-foreground hover:bg-brand/90">
              <Sparkles className="w-4 h-4 mr-2" />
              Explore with examples
            </Button>
          )}
          <Button
            onClick={onAddTask}
            variant="outline"
            className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Add your first task
          </Button>
        </div>

        <p className="text-xs text-muted-foreground mt-6 max-w-xs">
          Examples will clear your board and show you how it works.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[200px] text-center px-6 py-8">
      <p className="text-sm text-muted-foreground mb-2">
        No tasks in {columnTitle.toLowerCase()} yet
      </p>
      {columnTitle === "Tasks" && (
        <Button onClick={onAddTask} variant="ghost" size="sm">
          <Plus className="w-4 h-4 mr-1.5" />
          Add task
        </Button>
      )}
    </div>
  );
}
