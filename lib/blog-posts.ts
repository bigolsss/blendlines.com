export interface BlogPostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  dateModified?: string;
  readTime: string;
  author: string;
  category: "Developer Diary" | "Freelancing Reality Check" | "Productivity Experiments";
  tags: string[];
  keywords: string[];
}

export const BLOG_POSTS: BlogPostMeta[] = [
  {
    slug: "i-forgot-to-tell-users-to-sign-in",
    title:
      "Someone Messaged Me Because They Lost Their Tasks (So I Gamified Onboarding and Fixed Mobile)",
    description:
      "A real user DM'd me because they had no idea you needed to sign in with Google to save tasks on BlendLines. Here's how one awkward message triggered a full mobile overhaul, 500 XP onboarding quests, and a few embarrassing bug fixes.",
    date: "2026-12-01",
    dateModified: "2026-12-01",
    readTime: "6 min read",
    author: "Ollie Micek",
    category: "Developer Diary",
    tags: ["indie dev", "UX fixes", "gamification", "mobile"],
    keywords: [
      "free kanban board for freelancers",
      "mobile task management app",
      "gamified onboarding UX",
      "freelancer client update portal",
      "lightweight trello alternative",
      "indie SaaS lessons",
    ],
  },
  {
    slug: "building-blendlines-a-developers-journal",
    title: "Building BlendLines: The Procrastination Project That Actually Worked",
    description:
      "I started building BlendLines to avoid real work. Now it's a real thing that people use. Here's what that journey looked like.",
    date: "2026-05-07",
    dateModified: "2026-05-07",
    readTime: "7 min read",
    author: "Ollie Micek",
    category: "Developer Diary",
    tags: ["indie dev", "side project", "SaaS building"],
    keywords: [
      "indie developer journey",
      "side project development",
      "building a SaaS",
      "task management development",
      "freelance productivity tools",
    ],
  },
  {
    slug: "work-horse-vs-thinking-horse",
    title:
      "Work Horse or Thinking Horse? The Existential Freelancer Question That Hit Me Over Lunch",
    description:
      "Hi! I'm Ollie, and I just had an existential crisis over a toasted cheese sandwich. Here's what I learned about being a work horse trying to think like a thinking horse.",
    date: "2024-08-25",
    dateModified: "2024-08-25",
    readTime: "7 min read",
    author: "Ollie Micek",
    category: "Productivity Experiments",
    tags: ["productivity", "work-life balance", "mindset"],
    keywords: [
      "freelancer productivity",
      "work life balance",
      "freelance mindset",
      "productivity tips",
      "creative work",
      "freelance struggles",
    ],
  },
  {
    slug: "freelancer-task-management-guide",
    title: "The Tracing Paper Era: Task Management For People Who Are Bad At It",
    description:
      "I used to be an architect. Here's how a lost roll of tracing paper and a 3 AM panic led me to build a better way to manage tasks.",
    date: "2024-08-10",
    dateModified: "2024-08-10",
    readTime: "8 min read",
    author: "Ollie Micek",
    category: "Freelancing Reality Check",
    tags: ["freelancing", "indie dev", "aussie perspective"],
    keywords: [
      "freelancer task management",
      "architecture to programming",
      "indie developer productivity",
      "freelance workflow",
    ],
  },
  {
    slug: "kanban-vs-traditional-task-lists",
    title: "97 Tabs and One Big Mess: Why I Finally Gave Up on To-Do Lists",
    description:
      "I've tried every productivity system. Here's why lists failed me and how a simple Kanban board actually kept me sane during a 12-hour coding binge.",
    date: "2024-08-10",
    dateModified: "2024-08-10",
    readTime: "6 min read",
    author: "Ollie Micek",
    category: "Productivity Experiments",
    tags: ["kanban", "productivity", "self-deprecating"],
    keywords: [
      "kanban vs todo lists",
      "freelancer productivity",
      "WIP limits",
      "indie developer workflow",
    ],
  },
];

export const BLOG_CATEGORIES = [
  "All",
  "Developer Diary",
  "Freelancing Reality Check",
  "Productivity Experiments",
] as const;
