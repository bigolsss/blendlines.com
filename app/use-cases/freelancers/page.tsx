import type { Metadata, Viewport } from "next";
import Link from "next/link";
import {
  Archive,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Sparkles,
  Tag,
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
import { BreadcrumbSchema } from "@/components/seo/breadcrumb-schema";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "For Freelancers - Keep Client Work Readable",
  description:
    "BlendLines helps freelancers separate client work, sort priorities, and keep messy projects moving without relying on heavyweight project-management tooling.",
  path: "/use-cases/freelancers",
  ogEyebrow: "For Freelancers",
  keywords: [
    "freelancer task management",
    "client work organizer",
    "freelancer kanban board",
    "multi-client planning",
  ],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const freelancerMoves = [
  {
    icon: Tag,
    title: "Separate clients without splitting the week",
    description:
      "Use tags to keep client work distinct while still seeing your whole workload in one place.",
  },
  {
    icon: Briefcase,
    title: "Keep active delivery obvious",
    description:
      "The board makes it clear what is waiting on feedback, what is in motion, and what has actually shipped.",
  },
  {
    icon: Sparkles,
    title: "Break fuzzy briefs into next steps",
    description:
      "AI task breakdown is useful when a request is vague, overly broad, or mentally annoying to start.",
  },
  {
    icon: Archive,
    title: "Hold onto finished work",
    description:
      "Archive done items so delivery notes, admin, and old requests stay reviewable without cluttering the current board.",
  },
];

const weeklyRhythm = [
  {
    title: "Capture incoming asks",
    description:
      "New work lands in one place instead of spreading across notes, messages, and half-remembered tabs.",
  },
  {
    title: "Sort by client and stage",
    description:
      "Client tags and the board stages make it obvious what is blocked, what is in progress, and what can wait.",
  },
  {
    title: "Close the loop cleanly",
    description:
      "Move shipped items out of the way without losing the record of what you finished during the week.",
  },
];

export default function FreelancersPage() {
  return (
    <main className="min-h-screen bg-background">
      <BreadcrumbSchema
        items={[
          { name: "Home", item: absoluteUrl("/") },
          { name: "Use Cases", item: absoluteUrl("/use-cases") },
          { name: "Freelancers", item: absoluteUrl("/use-cases/freelancers") },
        ]}
      />
      <section className="border-b border-border/70">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)] lg:items-end lg:gap-16 lg:py-24">
          <div className="max-w-2xl">
            <Badge
              variant="outline"
              className="mb-4 rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
              Freelancers
            </Badge>
            <HeroHeading
              firstLine="CLIENT WORK"
              secondLine="WITHOUT THE SPRAWL"
              size="large"
              className="mb-5"
            />
            <p className="text-base leading-7 text-muted-foreground sm:text-lg">
              BlendLines helps you keep multiple clients, deliverables, and
              admin tasks visible without turning your week into a spreadsheet
              ritual or a giant project-management ceremony.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/">
                  Try the board
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/pricing">See pricing</Link>
              </Button>
            </div>
          </div>

          <Card className="border-border/70 bg-card/80">
            <CardHeader className="gap-3">
              <Badge
                variant="secondary"
                className="w-fit rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em]">
                Good today
              </Badge>
              <CardTitle className="text-2xl tracking-[-0.03em]">
                Best when you are juggling mixed client work.
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                The product is especially useful when you need one steady place
                to triage requests, protect focus, and keep finished work from
                disappearing.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                "Keep clients separated with tags instead of separate tools.",
                "See what is blocked and what is active without overthinking.",
                "Use AI breakdown when a brief arrives in a useless blob.",
                "Archive delivery history without cluttering the current week.",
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
              What changes
            </Badge>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              The board works best when it reduces switching cost.
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
              The goal is not to simulate a full agency operating system. It is
              to help you stay oriented while real work keeps arriving.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {freelancerMoves.map((item) => (
              <Card key={item.title} className="border-border/70">
                <CardHeader className="gap-3">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-brand/12 text-brand">
                    <item.icon className="size-5" />
                  </div>
                  <div className="space-y-2">
                    <CardTitle className="text-xl tracking-[-0.02em]">
                      {item.title}
                    </CardTitle>
                    <CardDescription className="text-sm leading-6">
                      {item.description}
                    </CardDescription>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted/45 px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <Badge
              variant="outline"
              className="mb-4 rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
              Weekly rhythm
            </Badge>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              A calmer week in three moves.
            </h2>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {weeklyRhythm.map((step, index) => (
              <Card key={step.title} className="border-border/70 bg-background">
                <CardHeader className="gap-3">
                  <Badge
                    variant="secondary"
                    className="w-fit rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em]">
                    Step {index + 1}
                  </Badge>
                  <CardTitle className="text-xl tracking-[-0.02em]">
                    {step.title}
                  </CardTitle>
                  <CardDescription className="text-sm leading-6">
                    {step.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
