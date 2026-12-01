"use client";

import { useEffect } from "react";
import {
  CalendarClock,
  Filter,
  LayoutTemplate,
  Plus,
  Share2,
  Trophy,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { resolveTagColor } from "@/lib/board-theme";
import { openOnboardingQuestsPanel } from "@/lib/onboarding-quests";
import type { Column, TagConfigMap, TaskCard } from "@/types/task";

interface CommandSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tasks: TaskCard[];
  columns: Column[];
  tagConfig: TagConfigMap;
  dueSoonOnly: boolean;
  onSelectTask: (task: TaskCard) => void;
  onAddTask: () => void;
  onToggleDueSoon: () => void;
  onFocusTag: (tagKey: string | "unassigned") => void;
  onOpenShareDialog: () => void;
  onOpenTemplates: () => void;
}

export function CommandSearchDialog({
  open,
  onOpenChange,
  tasks,
  columns,
  tagConfig,
  dueSoonOnly,
  onSelectTask,
  onAddTask,
  onToggleDueSoon,
  onFocusTag,
  onOpenShareDialog,
  onOpenTemplates,
}: CommandSearchDialogProps) {
  // Global ⌘K / Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  const activeTasks = tasks.filter((t) => !t.archived);
  const columnLabelMap = Object.fromEntries(
    columns.map((col) => [col.id, col.title])
  );

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search tasks & commands"
      description="Find any task, filter by client, or trigger a quick action.">
      <CommandInput placeholder="Search tasks, clients, or actions..." />
      <CommandList>
        <CommandEmpty>No matching tasks or commands found.</CommandEmpty>

        {activeTasks.length > 0 && (
          <CommandGroup heading={`Tasks (${activeTasks.length})`}>
            {activeTasks.map((task) => {
              const tagLabel = task.tag
                ? tagConfig[task.tag]?.label || task.tag
                : "No Category";
              const colLabel = columnLabelMap[task.status_column] || task.status_column;
              return (
                <CommandItem
                  key={task.id}
                  value={`${task.content} ${tagLabel} ${colLabel} ${task.client_request_instructions || ""}`}
                  onSelect={() => {
                    onSelectTask(task);
                    onOpenChange(false);
                  }}>
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: resolveTagColor(task.tag, tagConfig) }}
                  />
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {task.content}
                  </span>
                  <span className="shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {colLabel}
                  </span>
                </CommandItem>
              );
            })}
          </CommandGroup>
        )}

        <CommandSeparator />

        <CommandGroup heading="Quick Actions">
          <CommandItem
            onSelect={() => {
              onOpenChange(false);
              onAddTask();
            }}>
            <Plus className="h-4 w-4" />
            <span>Add new task</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              onOpenChange(false);
              onToggleDueSoon();
            }}>
            <CalendarClock className="h-4 w-4" />
            <span>
              {dueSoonOnly ? "Show all dates" : "Filter to Due Soon / Overdue"}
            </span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              onOpenChange(false);
              onOpenShareDialog();
            }}>
            <Share2 className="h-4 w-4" />
            <span>Share Client Update</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              onOpenChange(false);
              onOpenTemplates();
            }}>
            <LayoutTemplate className="h-4 w-4" />
            <span>Browse board templates</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              onOpenChange(false);
              openOnboardingQuestsPanel();
            }}>
            <Trophy className="h-4 w-4 text-[var(--brand)]" />
            <span>Open Learning Quests &amp; XP</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Focus on Project / Client">
          {Object.entries(tagConfig).map(([tagKey, config]) => (
            <CommandItem
              key={tagKey}
              value={`focus filter ${config.label}`}
              onSelect={() => {
                onFocusTag(tagKey);
                onOpenChange(false);
              }}>
              <Filter className="h-4 w-4" />
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: config.color }}
              />
              <span>Focus only on {config.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
