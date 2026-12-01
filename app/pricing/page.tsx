import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, CircleAlert } from "lucide-react";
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
import { absoluteUrl, createPageMetadata, siteConfig } from "@/lib/seo";
import { BreadcrumbSchema } from "@/components/seo/breadcrumb-schema";

export const metadata: Metadata = createPageMetadata({
  title: "Pricing - One Simple Plan",
  description:
    "BlendLines currently keeps pricing simple: one free plan, a focused workflow, and an honest look at what the product is best at today.",
  path: "/pricing",
  ogEyebrow: "Pricing",
  keywords: [
    "blendlines pricing",
    "free task management",
    "kanban board pricing",
    "freelancer productivity",
  ],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const included = [
  "A single board with To Do, In Progress, Review, and Done",
  "Context tags and filters for clients, projects, or personal work",
  "Mobile column switcher and 1-tap task movement on phones",
  "Shareable read-only client update pages with client feedback",
  "AI task breakdown when you need help getting started",
  "500 XP interactive onboarding quests + instant guest preview",
  "Automatic cloud sync across devices when you sign in with Google",
];

const bestFit = [
  "Freelancers who want one place for active client work",
  "Personal planning that mixes errands, admin, and side projects",
  "Small teams that need a lightweight queue, not a giant PM suite",
];

const notIdealYet = [
  "Granular permissions or department-level admin controls",
  "Time tracking, invoicing, or heavy reporting",
  "Deep workflow automation and enterprise process mapping",
];

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-background">
      <BreadcrumbSchema
        items={[
          { name: "Home", item: absoluteUrl("/") },
          { name: "Pricing", item: absoluteUrl("/pricing") },
        ]}
      />
      <section className="border-b border-border/70">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16 lg:py-24">
          <div className="max-w-2xl">
            <Badge
              variant="outline"
              className="mb-4 rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
              Pricing
            </Badge>
            <HeroHeading
              firstLine="ONE SIMPLE"
              secondLine="PLAN"
              size="large"
              className="mb-5"
            />
            <p className="text-base leading-7 text-muted-foreground sm:text-lg">
              BlendLines currently keeps pricing intentionally boring: no tier
              matrix, no per-seat math, and no trying to upsell the basics.
              Just the core workflow, free to start.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/login">
                  Get started free
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/features">See what is included</Link>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Open source under the MIT license —{" "}
              <a
                href={siteConfig.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground underline underline-offset-4 hover:text-foreground/80">
                view the code on GitHub
              </a>
              .
            </p>
          </div>

          <Card className="border-border/70 bg-card/85">
            <CardHeader className="gap-3">
              <Badge
                variant="secondary"
                className="w-fit rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em]">
                Current plan
              </Badge>
              <div className="flex items-end gap-2">
                <CardTitle className="text-5xl tracking-[-0.05em]">$0</CardTitle>
                <span className="pb-1 text-sm text-muted-foreground">
                  for now
                </span>
              </div>
              <CardDescription className="text-sm leading-6">
                One focused workflow for sorting active work, reviewing what is
                done, and keeping mixed responsibilities in one calmer view.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {included.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 size-4 text-brand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-2">
          <Card className="border-border/70">
            <CardHeader className="gap-3">
              <Badge
                variant="outline"
                className="w-fit rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
                Great fit
              </Badge>
              <CardTitle className="text-2xl tracking-[-0.03em]">
                Choose it when you want less ceremony.
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                BlendLines feels strongest when the real problem is sorting
                attention, not generating reports about the sorting.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {bestFit.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 size-4 text-brand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/70 bg-muted/45">
            <CardHeader className="gap-3">
              <Badge
                variant="outline"
                className="w-fit rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
                Not pretending
              </Badge>
              <CardTitle className="text-2xl tracking-[-0.03em]">
                It is not trying to fake enterprise depth.
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                If you need the list below, it is better to know that up front
                than to discover it after a week of setup.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {notIdealYet.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
                    <CircleAlert className="mt-0.5 size-4 text-muted-foreground" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="bg-muted/45 px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-4xl">
          <Card className="border-border/70">
            <CardHeader className="gap-3">
              <Badge
                variant="outline"
                className="w-fit rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
                Questions
              </Badge>
              <CardTitle className="text-2xl tracking-[-0.03em]">
                Need a better sense of fit?
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                The use-case pages show how the same workflow shifts for
                freelance delivery, personal planning, and small-team
                coordination.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/use-cases">
                  Browse use cases
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/blog">Read the thinking behind it</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
