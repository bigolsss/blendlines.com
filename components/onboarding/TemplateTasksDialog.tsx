"use client";

import { useState } from "react";
import { Sparkles, Briefcase, User, Zap, Check, Coffee, Palette, Camera, Code, PenTool, Megaphone } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

declare global {
  interface Window {
    markOnboardingComplete?: (stepId: string) => void;
  }
}

interface TemplateTask {
  content: string;
  column: "tasks" | "waiting" | "doing" | "done";
  tag?: string;
}

interface Template {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  popular?: boolean;
  tasks: TemplateTask[];
}

const COLUMN_LABELS: Record<TemplateTask["column"], string> = {
  tasks: "To Do",
  waiting: "In Progress",
  doing: "Review",
  done: "Done",
};

const TEMPLATES: Template[] = [
  {
    id: "freelancer",
    name: "Juggling Clients",
    description: "Two clients, one brain. Keep jobs separate without losing your mind.",
    icon: <Briefcase className="w-5 h-5" />,
    popular: true,
    tasks: [
      { content: "Send invoice to Client A — 30 days overdue, polite nudge #3", column: "tasks", tag: "job1" },
      { content: "Kick off discovery call with new client — don't let them run the agenda", column: "tasks", tag: "job2" },
      { content: "Write scope of work before they 'just want one small thing'", column: "tasks", tag: "job1" },
      { content: "Waiting on logo approval — 'make it pop' pending feedback", column: "waiting", tag: "job2" },
      { content: "Revising homepage copy after third brief change", column: "doing", tag: "job1" },
      { content: "Delivered brand assets — client actually loved them", column: "done", tag: "job2" },
    ],
  },
  {
    id: "side-project",
    name: "Side Project",
    description: "The thing you're building at 11pm that might actually go somewhere.",
    icon: <Zap className="w-5 h-5" />,
    tasks: [
      { content: "Validate the idea before building anything — yes, actually do this", column: "tasks", tag: "personal" },
      { content: "Set up domain + basic landing page to test interest", column: "tasks", tag: "personal" },
      { content: "Post in 3 communities to get real feedback, not just vibes", column: "tasks", tag: "personal" },
      { content: "Wire up auth so people can actually use the thing", column: "doing", tag: "personal" },
      { content: "Wrote the README — shipped to Product Hunt next week", column: "done", tag: "personal" },
    ],
  },
  {
    id: "personal",
    name: "Life Admin",
    description: "The non-glamorous stuff that quietly runs your life.",
    icon: <User className="w-5 h-5" />,
    tasks: [
      { content: "Sort out that tax stuff before it becomes an actual problem", column: "tasks", tag: "personal" },
      { content: "Reply to the 4 emails that have been 'unread' for 2 weeks", column: "tasks", tag: "personal" },
      { content: "Cancel the subscription I forgot I signed up for", column: "tasks", tag: "personal" },
      { content: "Update CV / portfolio — it's embarrassingly out of date", column: "doing", tag: "personal" },
      { content: "Actually took a full day off — 10/10 would recommend", column: "done", tag: "personal" },
    ],
  },
  {
    id: "daily-focus",
    name: "Daily Focus",
    description: "One clear board for today. Move fast, get things done, feel human.",
    icon: <Coffee className="w-5 h-5" />,
    tasks: [
      { content: "Pick the ONE most important thing to ship today — just one", column: "tasks", tag: "personal" },
      { content: "Block off 2h of deep work — phone in another room, close Slack", column: "tasks", tag: "personal" },
      { content: "Send the thing you've been overthinking — it's good enough", column: "tasks", tag: "job1" },
      { content: "Hammering through the actual work right now", column: "doing", tag: "job1" },
      { content: "Morning review done — priorities locked in", column: "done", tag: "personal" },
    ],
  },
  // New freelancer templates
  {
    id: "web-design",
    name: "Web Design Project",
    description: "Full website project from discovery to launch.",
    icon: <Code className="w-5 h-5" />,
    tasks: [
      { content: "Discovery call & brief collection", column: "tasks", tag: "job1" },
      { content: "Competitor analysis & mood board", column: "tasks", tag: "job1" },
      { content: "Wireframes & site architecture", column: "doing", tag: "job1" },
      { content: "Client reviews wireframes", column: "waiting", tag: "job1" },
      { content: "Visual design mockups", column: "doing", tag: "job1" },
      { content: "Client approves design", column: "waiting", tag: "job1" },
      { content: "Build in Webflow/WordPress", column: "doing", tag: "job1" },
      { content: "Content migration & setup", column: "tasks", tag: "job1" },
      { content: "Testing & bug fixes", column: "tasks", tag: "job1" },
      { content: "Launch & hand off", column: "done", tag: "job1" },
    ],
  },
  {
    id: "brand-identity",
    name: "Brand Identity",
    description: "Logo, colors, and brand guidelines for a client.",
    icon: <Palette className="w-5 h-5" />,
    tasks: [
      { content: "Discovery questionnaire", column: "tasks", tag: "job1" },
      { content: "Mood board & direction options", column: "tasks", tag: "job1" },
      { content: "Client selects direction", column: "waiting", tag: "job1" },
      { content: "Initial logo concepts (3)", column: "doing", tag: "job1" },
      { content: "Client reviews concepts", column: "waiting", tag: "job1" },
      { content: "Refine selected concept", column: "doing", tag: "job1" },
      { content: "Finalize logo files", column: "doing", tag: "job1" },
      { content: "Create brand guidelines", column: "tasks", tag: "job1" },
      { content: "Deliver all files & assets", column: "done", tag: "job1" },
    ],
  },
  {
    id: "photography",
    name: "Photography Project",
    description: "Photo shoot booking through to delivery.",
    icon: <Camera className="w-5 h-5" />,
    tasks: [
      { content: "Inquire received — respond within 24h", column: "tasks", tag: "job1" },
      { content: "Send quote & contract", column: "tasks", tag: "job1" },
      { content: "Client books & pays deposit", column: "waiting", tag: "job1" },
      { content: "Pre-shoot consultation & shot list", column: "tasks", tag: "job1" },
      { content: "Photo shoot day", column: "doing", tag: "job1" },
      { content: "Culling & editing photos", column: "doing", tag: "job1" },
      { content: "Client proofing gallery", column: "waiting", tag: "job1" },
      { content: "Client selects favorites", column: "waiting", tag: "job1" },
      { content: "Final edits & delivery", column: "done", tag: "job1" },
    ],
  },
  {
    id: "content-campaign",
    name: "Content Campaign",
    description: "Plan and execute a content marketing campaign.",
    icon: <Megaphone className="w-5 h-5" />,
    tasks: [
      { content: "Brief & keyword research", column: "tasks", tag: "job1" },
      { content: "Content strategy & topic ideas", column: "tasks", tag: "job1" },
      { content: "Content calendar planning", column: "tasks", tag: "job1" },
      { content: "Write blog posts/articles", column: "doing", tag: "job1" },
      { content: "Client reviews content", column: "waiting", tag: "job1" },
      { content: "Final edits & publish", column: "doing", tag: "job1" },
      { content: "Social media posts", column: "doing", tag: "job1" },
      { content: "Email newsletter", column: "tasks", tag: "job1" },
      { content: "Performance report", column: "done", tag: "job1" },
    ],
  },
  {
    id: "software-build",
    name: "Software Build",
    description: "Track progress on a custom software project.",
    icon: <Code className="w-5 h-5" />,
    tasks: [
      { content: "Requirements gathering", column: "tasks", tag: "job1" },
      { content: "Technical specification", column: "tasks", tag: "job1" },
      { content: "Design system setup", column: "tasks", tag: "job1" },
      { content: "Core functionality build", column: "doing", tag: "job1" },
      { content: "Client demo & feedback", column: "waiting", tag: "job1" },
      { content: "Iterate based on feedback", column: "doing", tag: "job1" },
      { content: "Testing & QA", column: "tasks", tag: "job1" },
      { content: "Bug fixes", column: "doing", tag: "job1" },
      { content: "Deploy to production", column: "done", tag: "job1" },
    ],
  },
  {
    id: "interior-renovation",
    name: "Interior Renovation",
    description: "Track an interior design or renovation project.",
    icon: <PenTool className="w-5 h-5" />,
    tasks: [
      { content: "Initial consultation", column: "tasks", tag: "job1" },
      { content: "Measure site & photo documentation", column: "tasks", tag: "job1" },
      { content: "Concept design & mood boards", column: "doing", tag: "job1" },
      { content: "Client reviews concepts", column: "waiting", tag: "job1" },
      { content: "Detailed drawings & specifications", column: "doing", tag: "job1" },
      { content: "Contractor quotes", column: "waiting", tag: "job1" },
      { content: "Procure materials", column: "tasks", tag: "job1" },
      { content: "Installation & styling", column: "doing", tag: "job1" },
      { content: "Final reveal & photos", column: "done", tag: "job1" },
    ],
  },
];

interface TemplateTasksDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLoadTemplate: (tasks: TemplateTask[]) => void;
}

export function TemplateTasksDialog({
  open,
  onOpenChange,
  onLoadTemplate,
}: TemplateTasksDialogProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const handleLoadTemplate = (template: Template) => {
    setSelectedTemplate(template.id);
    onLoadTemplate(template.tasks);

    setTimeout(() => {
      onOpenChange(false);
      setSelectedTemplate(null);
    }, 600);

    if (window.markOnboardingComplete) {
      window.markOnboardingComplete("create_task");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col overflow-hidden p-0 sm:max-w-2xl">
        <div className="shrink-0 bg-primary p-5 text-primary-foreground sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="shrink-0 rounded-xl bg-primary-foreground/15 p-2.5 sm:p-3">
              <Sparkles className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="flex-1 pr-6">
              <DialogTitle className="mb-1 text-lg font-bold text-primary-foreground sm:text-xl">
                Load an example board
              </DialogTitle>
              <DialogDescription className="text-xs text-primary-foreground/75 sm:text-sm">
                Pick one to see how it feels in action. You can edit or delete anything — it&apos;s just a starting point.
              </DialogDescription>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            {TEMPLATES.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => handleLoadTemplate(template)}
                disabled={selectedTemplate === template.id}
                className={`relative rounded-xl border-2 p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${
                  selectedTemplate === template.id
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30"
                    : "border-border bg-card hover:border-foreground/30"
                }`}
              >
                {template.popular && (
                  <div className="absolute right-3 top-3 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">
                    Popular
                  </div>
                )}

                <div className="mb-3 flex items-start gap-3">
                  <div className="shrink-0 rounded-lg bg-primary p-2 text-primary-foreground">
                    {template.icon}
                  </div>
                  <div className={`min-w-0 flex-1 ${template.popular ? "pr-16" : ""}`}>
                    <h3 className="mb-1 font-bold leading-tight text-foreground">
                      {template.name}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {template.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {template.tasks.length} tasks included
                  </p>
                  {template.tasks.slice(0, 3).map((task, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <span className={`mt-0.5 inline-block shrink-0 rounded px-1.5 py-0.5 text-[9px] font-semibold leading-tight ${
                        task.column === "done" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400" :
                        task.column === "doing" ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400" :
                        task.column === "waiting" ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {COLUMN_LABELS[task.column]}
                      </span>
                      <span className="truncate">{task.content}</span>
                    </div>
                  ))}
                  {template.tasks.length > 3 && (
                    <div className="pl-1 text-xs text-muted-foreground">
                      + {template.tasks.length - 3} more
                    </div>
                  )}
                </div>

                {selectedTemplate === template.id && (
                  <div className="mt-3 flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                    <Check className="h-4 w-4" />
                    Loading...
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between border-t border-border bg-card px-4 py-3 sm:px-6">
          <p className="text-xs text-muted-foreground">
            This will replace your current board tasks
          </p>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
