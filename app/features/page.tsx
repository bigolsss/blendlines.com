import type { Metadata, Viewport } from "next";
import Link from "next/link";
import {
  Archive,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Tag,
  Zap,
  Clock,
  Globe,
  Calendar,
  FileText,
  Layout,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HeroHeading } from "@/components/ui/hero-heading";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";
import { BreadcrumbSchema } from "@/components/seo/breadcrumb-schema";

export const metadata: Metadata = createPageMetadata({
  title: "Features - A Calmer Task Flow for Real Work",
  description:
    "BlendLines keeps work readable with a simple stage-based board, context tags, AI task breakdown, and a lighter way to review what is done.",
  path: "/features",
  ogEyebrow: "Features",
  keywords: [
    "task management features",
    "kanban board",
    "freelancer task manager",
    "personal planning board",
    "lightweight project workflow",
  ],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const coreFeatures = [
  {
    icon: Zap,
    title: "Stage-based flow",
    description:
      "Tasks move through a small, readable set of stages so you can see what is active, blocked, or finished without decoding a giant system.",
    bullets: [
      "To Do, In Progress, Review, and Done",
      "Drag-and-drop on desktop + 1-tap Move controls on mobile",
      "A board that stays legible under load",
    ],
  },
  {
    icon: Tag,
    title: "Context tags",
    description:
      "Separate clients, projects, or life admin inside the same board with simple labels instead of spinning up endless new boards.",
    bullets: [
      "Filter by project or client",
      "Keep mixed work in one place",
      "Quick visual grouping at a glance",
    ],
  },
  {
    icon: Sparkles,
    title: "AI task breakdown",
    description:
      "When a task is too vague or too large, you can turn it into smaller next steps without leaving the board.",
    bullets: [
      "Useful for messy briefs",
      "Keeps momentum when you are stuck",
      "Optional, not everywhere all the time",
    ],
  },
  {
    icon: Archive,
    title: "Lightweight review",
    description:
      "Finished work can be archived instead of lost, which makes the board useful as a working record instead of a disposable list.",
    bullets: [
      "Keep active work uncluttered",
      "Review old completed items when needed",
      "Reduce delete-or-forget behavior",
    ],
  },
];

const fitCases = [
  {
    title: "Freelance delivery",
    description:
      "Good when you are juggling several clients and need to sort active work without building a process maze.",
  },
  {
    title: "Personal planning",
    description:
      "Useful for life admin, errands, and side projects when a to-do list keeps turning into a guilt museum.",
  },
  {
    title: "Small-team leads",
    description:
      "Helpful when one person needs a calm source of truth for a small queue of work, requests, and blockers.",
  },
];

const comingSoonFeatures = [
  {
    icon: Globe,
    title: "White-Label Subdomains",
    description:
      "Your own branded domain for client portals. Set up a custom subdomain like updates.youragency.com for a professional touch.",
    status: "Paid Feature",
  },
  {
    icon: Calendar,
    title: "Project Timeline",
    description:
      "Visual timeline and milestones view. Track project phases, set milestone markers, and see the big picture without leaving your board.",
    status: "Available Now",
  },
  {
    icon: FileText,
    title: "Weekly Update Generator",
    description:
      "Auto-generate polished weekly reports from your board activity. Share progress with stakeholders in seconds.",
    status: "Available Now",
  },
  {
    icon: Layout,
    title: "Accountless Demo Board",
    description:
      "Share a clean, read-only demo with clients or teammates. No signup required — just a quick preview of how BlendLines works.",
    status: "Available Now",
  },
  {
    icon: FileText,
    title: "Google Drive Attachments",
    description:
      "Attach Google Drive files directly to tasks. Keep all your project assets connected and accessible from your board.",
    status: "Available Now",
  },
];

const faqs = [
  {
    question: "Is BlendLines free?",
    answer:
      "Yes. The current product is free to use, with the core workflow centered on a simple board, filters, and AI task breakdown.",
  },
  {
    question: "Does it work on smaller screens?",
    answer:
      "Yes. BlendLines includes a sticky mobile column switcher, 1-tap card move controls, touch-friendly menus, and inline date pickers so you can run your board cleanly on any phone.",
  },
  {
    question: "Is it trying to be an enterprise PM suite?",
    answer:
      "No. BlendLines is strongest when you want clarity and low friction, not layered permissions, automations, billing, and reporting dashboards.",
  },
];

export default function FeaturesPage() {
  return (
    <>
      <script
        id="features-faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: faq.answer,
              },
            })),
          }),
        }}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", item: absoluteUrl("/") },
          { name: "Features", item: absoluteUrl("/features") },
        ]}
      />
      <main className="min-h-screen bg-background">
      <section className="border-b border-border/70">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)] lg:items-end lg:gap-16 lg:py-24">
          <div className="max-w-2xl">
            <Badge
              variant="outline"
              className="mb-4 rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
              Features
            </Badge>
            <HeroHeading
              firstLine="CALMER TASK"
              secondLine="FLOW"
              size="large"
              className="mb-5"
            />
            <p className="text-base leading-7 text-muted-foreground sm:text-lg">
              BlendLines is built for people who want a board that stays
              readable as work piles up. It favors quick sorting, clean stages,
              and lightweight context over heavy process.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/">
                  Try the board
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/use-cases">See use cases</Link>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Best fit for freelancers, solo operators, and small teams that
              want clarity more than ceremony.
            </p>
          </div>

          <Card className="border-border/70 bg-card/80">
            <CardHeader>
              <Badge
                variant="secondary"
                className="w-fit rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em]">
                Today
              </Badge>
              <CardTitle className="text-2xl tracking-[-0.03em]">
                What BlendLines does well
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                It is strongest when you need one calm place to sort active work
                and decide what deserves attention next.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                "Move work through a simple four-stage board.",
                "Use tags to separate clients, projects, or personal categories.",
                "Break vague tasks into smaller steps when you need a prompt.",
                "Archive done work without turning the board into a landfill.",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 size-4 text-brand" />
                  <p className="text-sm leading-6 text-foreground">{item}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <Badge
              variant="outline"
              className="mb-4 rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
              Core workflow
            </Badge>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              The product is strongest when it stays obvious.
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
              Instead of a long checklist of abstract capabilities, BlendLines
              leans on a few moves that make day-to-day work easier.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {coreFeatures.map((feature) => (
              <Card key={feature.title} className="border-border/70">
                <CardHeader className="gap-3">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-brand/12 text-brand">
                    <feature.icon className="size-5" />
                  </div>
                  <div className="space-y-2">
                    <CardTitle className="text-xl tracking-[-0.02em]">
                      {feature.title}
                    </CardTitle>
                    <CardDescription className="text-sm leading-6">
                      {feature.description}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {feature.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
                        <CheckCircle2 className="mt-0.5 size-4 text-brand" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted/45 px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
            <div className="max-w-xl">
              <Badge
                variant="outline"
                className="mb-4 rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
                Best fit
              </Badge>
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                One board, different kinds of work.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
                The same workflow adapts well when the problem is sorting mixed
                work, not building a giant operating system around it.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {fitCases.map((item) => (
                <Card key={item.title} className="border-border/70 bg-background">
                  <CardHeader className="gap-3">
                    <CardTitle className="text-lg tracking-[-0.02em]">
                      {item.title}
                    </CardTitle>
                    <CardDescription className="text-sm leading-6">
                      {item.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="max-w-xl">
              <Badge
                variant="outline"
                className="mb-4 rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
                FAQ
              </Badge>
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                The honest version.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                Clear expectations do more for trust than a stuffed comparison
                table.
              </p>
            </div>

            <div className="space-y-4">
              {faqs.map((faq) => (
                <Card key={faq.question} className="border-border/70">
                  <CardHeader className="gap-2">
                    <CardTitle className="text-lg tracking-[-0.02em]">
                      {faq.question}
                    </CardTitle>
                    <CardDescription className="text-sm leading-6">
                      {faq.answer}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-b from-muted/30 to-muted/45 px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center text-center mb-12">
            <Badge
              variant="secondary"
              className="mb-4 rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em]">
              <Clock className="w-3 h-3 mr-1.5" />
              Coming Soon
            </Badge>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl mb-4">
              What's next for BlendLines
            </h2>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              We're building more ways to make BlendLines work for you. Here's what's in the pipeline.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {comingSoonFeatures.map((feature, index) => (
              <Card
                key={feature.title}
                className={`border-border/70 relative overflow-hidden ${index === 0 ? 'sm:col-span-2 lg:col-span-1' : ''}`}>
                <div className="absolute top-3 right-3">
                  <Badge
                    variant="outline"
                    className={`rounded-full px-2.5 py-1 text-[0.6rem] font-medium uppercase tracking-wider ${
                      feature.status === 'Paid Feature'
                        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800'
                        : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-900/50 dark:text-slate-400 dark:border-slate-800'
                    }`}>
                    {feature.status}
                  </Badge>
                </div>
                <CardHeader className="gap-3 pb-4">
                  <div className={`flex size-11 items-center justify-center rounded-xl ${
                    feature.status === 'Paid Feature'
                      ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400'
                      : 'bg-muted/70 text-muted-foreground'
                  }`}>
                    <feature.icon className="size-5" />
                  </div>
                  <div className="space-y-2 pt-1">
                    <CardTitle className="text-lg tracking-[-0.02em]">
                      {feature.title}
                    </CardTitle>
                    <CardDescription className="text-sm leading-6">
                      {feature.description}
                    </CardDescription>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>

          <div className="mt-10 text-center">
            <p className="text-sm text-muted-foreground">
              Want to shape what we build next?{" "}
              <a
                href="https://olliemicek.com?utm_source=blendlines&utm_page=features"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:underline underline-offset-4">
                Get in touch
              </a>
            </p>
          </div>
        </div>
      </section>
      </main>
    </>
  );
}
