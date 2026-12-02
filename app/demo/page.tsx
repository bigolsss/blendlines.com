"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Share2,
  Eye,
  MessageSquare,
  Clock,
  CheckCircle2,
  ArrowRight,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Column,
  TaskCard,
  type TagConfigMap,
} from "@/types/task";

const DEMO_TAG_CONFIG: TagConfigMap = {
  web: {
    label: "Website Redesign",
    color: "#8b5cf6",
    textColor: "text-white",
    bgColor: "#8b5cf6",
  },
  branding: {
    label: "Brand Identity",
    color: "#0ea5e9",
    textColor: "text-white",
    bgColor: "#0ea5e9",
  },
  social: {
    label: "Social Media",
    color: "#f59e0b",
    textColor: "text-white",
    bgColor: "#f59e0b",
  },
};

const DEMO_TASKS: TaskCard[] = [
  {
    id: "demo-1",
    content: "Homepage wireframe complete",
    status_column: "done",
    tag: "web",
    client_visible: true,
    needs_client_input: false,
    position: 1000,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-2",
    content: "Client approved color palette",
    status_column: "done",
    tag: "branding",
    client_visible: true,
    needs_client_input: false,
    position: 2000,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-3",
    content: "Mobile layouts in progress",
    status_column: "doing",
    tag: "web",
    client_visible: true,
    needs_client_input: false,
    position: 3000,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-4",
    content: "Logo concepts ready for review",
    status_column: "waiting",
    tag: "branding",
    client_visible: true,
    needs_client_input: true,
    client_request_type: "approval",
    client_request_instructions: "Please review the 3 logo concepts and let me know which direction you prefer.",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-5",
    content: "Awaiting final copy for about page",
    status_column: "waiting",
    tag: "web",
    client_visible: true,
    needs_client_input: true,
    client_request_type: "text_content",
    client_request_instructions: "Can you send the final text for the about page?",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-6",
    content: "Instagram post schedule",
    status_column: "tasks",
    tag: "social",
    client_visible: false,
    needs_client_input: false,
    position: 4000,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-7",
    content: "Font selection",
    status_column: "tasks",
    tag: "branding",
    client_visible: false,
    needs_client_input: false,
    position: 5000,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const columns: Column[] = [
  { id: "tasks", title: "To Do", color: "text-primary", bgColor: "bg-surface", borderColor: "border-slate-100" },
  { id: "waiting", title: "Awaiting Response", color: "text-primary", bgColor: "bg-surface", borderColor: "border-slate-100" },
  { id: "doing", title: "In Progress", color: "text-primary", bgColor: "bg-surface", borderColor: "border-slate-100" },
  { id: "done", title: "Done", color: "text-primary", bgColor: "bg-surface", borderColor: "border-slate-100" },
];

export default function DemoPage() {
  const [tasks, setTasks] = useState<TaskCard[]>(DEMO_TASKS);
  const [activeColumn, setActiveColumn] = useState<TaskCard["status_column"]>("tasks");
  const [activeFilters, setActiveFilters] = useState<Set<string | "unassigned">>(
    new Set(["web", "branding", "social"])
  );

  const columnOrder: Array<TaskCard["status_column"]> = [
    "tasks",
    "waiting",
    "doing",
    "done",
  ];

  const getColumnCards = (columnId: string) => {
    return tasks
      .filter((card) => {
        if (card.status_column !== columnId) return false;
        if (!card.tag) return activeFilters.has("unassigned");
        return activeFilters.has(card.tag);
      })
      .sort((a, b) => (a.position || 0) - (b.position || 0));
  };

  const handleAdvanceTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const idx = columnOrder.indexOf(task.status_column);
        const nextColumn = columnOrder[(idx + 1) % columnOrder.length];
        return { ...task, status_column: nextColumn };
      })
    );
  };

  const clientVisibleTasks = tasks.filter((t) => t.client_visible);
  const clientDone = clientVisibleTasks.filter((t) => t.status_column === "done");
  const clientDoing = clientVisibleTasks.filter((t) => t.status_column === "doing");
  const clientWaiting = clientVisibleTasks.filter((t) => t.status_column === "waiting");

  return (
    <div className="min-h-screen bg-surface overflow-x-clip">
      {/* Demo Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="font-black text-lg sm:text-xl tracking-tight shrink-0">
              <span className="text-foreground">Blend</span>
              <span className="text-orange-500">Lines</span>
            </div>
            <span className="text-[11px] sm:text-xs bg-orange-500/10 text-orange-600 dark:text-orange-400 px-2 py-0.5 sm:py-1 rounded-full font-medium shrink-0">
              <span className="sm:hidden">Demo</span>
              <span className="hidden sm:inline">Demo Mode</span>
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Button asChild variant="outline" size="sm" className="px-2.5 sm:px-3">
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild size="sm" className="px-2.5 sm:px-3">
              <Link href="/">
                <span className="sm:hidden">Start Free</span>
                <span className="hidden sm:inline">Create Free Board</span>
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Demo Banner */}
      <div className="bg-orange-500/10 border-b border-orange-500/20">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between">
          <div className="flex items-start sm:items-center gap-2 text-xs sm:text-sm text-orange-700 dark:text-orange-300">
            <Play className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>Try it out!</strong> Sample board. Move tasks between columns and watch the client view below update live.
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-6">
        {/* Tag Filters */}
        <div className="flex flex-wrap gap-2 mb-4 sm:mb-6">
          {Object.entries(DEMO_TAG_CONFIG).map(([key, config]) => (
            <button
              key={key}
              onClick={() => {
                setActiveFilters((prev) => {
                  const newFilters = new Set(prev);
                  if (newFilters.has(key)) {
                    newFilters.delete(key);
                  } else {
                    newFilters.add(key);
                  }
                  return newFilters;
                });
              }}
              className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
                activeFilters.has(key)
                  ? "text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
              style={
                activeFilters.has(key)
                  ? { backgroundColor: config.color }
                  : undefined
              }
            >
              {config.label}
            </button>
          ))}
        </div>

        {/* Sticky Mobile Column Switcher */}
        <div className="md:hidden sticky top-[57px] z-40 -mx-3 px-3 py-2 mb-4 bg-surface/95 backdrop-blur-sm border-y border-border">
          <div className="grid grid-cols-4 gap-1.5" role="tablist" aria-label="Board columns">
            {columns.map((column) => {
              const count = getColumnCards(column.id).length;
              const isActive = activeColumn === column.id;
              const shortLabel =
                column.id === "waiting" ? "Waiting" : column.id === "doing" ? "Active" : column.title;
              return (
                <button
                  key={column.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveColumn(column.id)}
                  className={`flex flex-col items-center justify-center rounded-md px-1.5 py-2 text-xs font-medium transition-colors min-h-[44px] ${
                    isActive
                      ? "bg-foreground text-background"
                      : "bg-background text-muted-foreground border border-border"
                  }`}
                >
                  <span className="truncate max-w-full">{shortLabel}</span>
                  <span className={`text-[10px] tabular-nums ${isActive ? "opacity-80" : "opacity-60"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Board */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {columns.map((column) => {
            const columnTasks = getColumnCards(column.id);
            const mobileHidden = activeColumn !== column.id ? "hidden md:block" : "";
            return (
              <div
                key={column.id}
                className={`bg-background rounded-lg border border-border ${mobileHidden}`}
              >
                <div className="p-3 border-b border-border flex items-center justify-between">
                  <h3 className="font-semibold text-sm">{column.title}</h3>
                  <span className="text-xs text-muted-foreground">
                    {columnTasks.length}
                  </span>
                </div>
                <div className="p-3 space-y-3 min-h-[200px]">
                  {columnTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`p-3 rounded-lg border bg-card ${
                        task.needs_client_input && !task.client_responded_at
                          ? "border-amber-300 bg-amber-50/50 dark:border-amber-700/50 dark:bg-amber-950/20"
                          : "border-border"
                      }`}
                    >
                      <p className="text-sm text-card-foreground mb-2">
                        {task.content}
                      </p>
                      <div className="flex items-center gap-2 flex-wrap">
                        {task.tag && (
                          <span
                            className="text-xs px-2 py-0.5 rounded-full text-white"
                            style={{
                              backgroundColor: DEMO_TAG_CONFIG[task.tag as keyof typeof DEMO_TAG_CONFIG]?.color,
                            }}
                          >
                            {DEMO_TAG_CONFIG[task.tag as keyof typeof DEMO_TAG_CONFIG]?.label}
                          </span>
                        )}
                        {task.client_visible && (
                          <Eye className="w-3 h-3 text-muted-foreground" />
                        )}
                        {task.needs_client_input && !task.client_responded_at && (
                          <span className="text-xs flex items-center gap-1 text-amber-600 dark:text-amber-400">
                            <MessageSquare className="w-3 h-3" />
                            Pending response
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleAdvanceTask(task.id)}
                          className="ml-auto inline-flex h-8 sm:h-7 items-center gap-1 rounded-md border border-border bg-secondary/70 px-2.5 sm:px-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
                          title="Move to next column">
                          <span>Move</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {columnTasks.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-8">
                      No tasks in {column.title.toLowerCase()}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Client Update Preview */}
        <div className="mt-10 sm:mt-12 p-4 sm:p-6 bg-muted/30 rounded-xl border border-dashed border-border">
          <h3 className="font-semibold text-base sm:text-lg mb-4 flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            What your clients see (live)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-background p-4 rounded-lg border">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium">Completed ({clientDone.length})</span>
              </div>
              <ul className="text-sm text-muted-foreground space-y-1">
                {clientDone.length > 0 ? clientDone.map((t) => (
                  <li key={t.id}>{t.content}</li>
                )) : <li>None yet</li>}
              </ul>
            </div>
            <div className="bg-background p-4 rounded-lg border">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-medium">In Progress ({clientDoing.length})</span>
              </div>
              <ul className="text-sm text-muted-foreground space-y-1">
                {clientDoing.length > 0 ? clientDoing.map((t) => (
                  <li key={t.id}>{t.content}</li>
                )) : <li>None right now</li>}
              </ul>
            </div>
            <div className="bg-background p-4 rounded-lg border border-amber-200 bg-amber-50/50 dark:border-amber-800/50 dark:bg-amber-950/20">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-medium">Your Input Needed ({clientWaiting.length})</span>
              </div>
              <ul className="text-sm space-y-1">
                {clientWaiting.length > 0 ? clientWaiting.map((t) => (
                  <li key={t.id} className="text-amber-700 dark:text-amber-300">{t.content}</li>
                )) : <li className="text-muted-foreground">All caught up</li>}
              </ul>
            </div>
          </div>
          <div className="mt-4 text-center">
            <Button asChild>
              <Link href="/">
                Create Your Own Board <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            Free project management for freelancers.{" "}
            <Link href="/login" className="underline hover:text-foreground">
              Get started
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}