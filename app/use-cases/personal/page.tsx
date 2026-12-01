import type { Metadata, Viewport } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Clock,
  Heart,
  Target,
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
  title: "For Personal Planning - One Place for the Mixed Stuff",
  description:
    "BlendLines gives personal planning a calmer structure by helping you sort routines, errands, goals, and side projects inside one visible workflow.",
  path: "/use-cases/personal",
  ogEyebrow: "Personal Planning",
  keywords: [
    "personal planning",
    "personal task board",
    "life admin organizer",
    "goal planning app",
  ],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const patterns = [
  {
    icon: Brain,
    title: "Get it out of your head",
    description:
      "Tasks stop competing for memory once everything lands in a board you can actually scan.",
  },
  {
    icon: Clock,
    title: "See what deserves today",
    description:
      "The stage-based layout makes it easier to decide what is active, what is waiting, and what can stay parked.",
  },
  {
    icon: Target,
    title: "Break goals into smaller steps",
    description:
      "Large goals become less slippery when they can be translated into concrete next moves.",
  },
  {
    icon: Heart,
    title: "Keep life admin and side projects together",
    description:
      "You do not need separate apps for chores, projects, and personal goals just to feel organized.",
  },
];

const useCases = [
  "Routines and weekly reset lists",
  "Errands and household admin",
  "Learning plans and side projects",
  "Personal goals that need visible next steps",
];

export default function PersonalPage() {
  return (
    <main className="min-h-screen bg-background">
      <BreadcrumbSchema
        items={[
          { name: "Home", item: absoluteUrl("/") },
          { name: "Use Cases", item: absoluteUrl("/use-cases") },
          { name: "Personal Planning", item: absoluteUrl("/use-cases/personal") },
        ]}
      />
      <section className="border-b border-border/70">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(18rem,0.95fr)] lg:items-end lg:gap-16 lg:py-24">
          <div className="max-w-2xl">
            <Badge
              variant="outline"
              className="mb-4 rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
              Personal planning
            </Badge>
            <HeroHeading
              firstLine="ONE PLACE FOR"
              secondLine="THE MIXED STUFF"
              size="large"
              className="mb-5"
            />
            <p className="text-base leading-7 text-muted-foreground sm:text-lg">
              BlendLines works well when your personal tasks are not just chores.
              It helps hold routines, admin, errands, and longer-term goals in
              one view that still feels usable day to day.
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
                Works well for
              </Badge>
              <CardTitle className="text-2xl tracking-[-0.03em]">
                Personal planning that has outgrown the basic list.
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                The board gives mixed responsibilities enough structure to stay
                visible without becoming a complicated life-optimization hobby.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {useCases.map((item) => (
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
              Why it helps
            </Badge>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              The board makes mixed commitments easier to trust.
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
              Personal work usually breaks because everything feels equally
              important. BlendLines helps by creating just enough separation to
              choose the next useful thing.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {patterns.map((item) => (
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
    </main>
  );
}
