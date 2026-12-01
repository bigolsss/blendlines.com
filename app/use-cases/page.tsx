import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ArrowRight, Briefcase, Heart, Users } from "lucide-react";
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
  title: "Use Cases - Choose the Rhythm That Fits",
  description:
    "Explore how BlendLines adapts to freelance delivery, personal planning, and lightweight team coordination without changing the core workflow.",
  path: "/use-cases",
  ogEyebrow: "Use Cases",
  keywords: [
    "task management use cases",
    "freelance task workflow",
    "personal planning board",
    "small team coordination",
  ],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const useCases = [
  {
    icon: Briefcase,
    title: "Freelancers",
    href: "/use-cases/freelancers",
    description:
      "Keep multiple clients, deliverables, and admin tasks inside one clear board without turning the week into tab soup.",
    points: [
      "Client tags without separate board sprawl",
      "Simple weekly triage",
      "A calmer way to see blockers and done work",
    ],
  },
  {
    icon: Heart,
    title: "Personal planning",
    href: "/use-cases/personal",
    description:
      "Use the board for life admin, errands, side projects, and routines when a basic list no longer feels trustworthy.",
    points: [
      "Personal categories that stay readable",
      "Space for both chores and goals",
      "Less mental clutter from mixed commitments",
    ],
  },
  {
    icon: Users,
    title: "Small teams",
    href: "/use-cases/teams",
    description:
      "Best for small-team leads who want lightweight queue management and honest expectations, not enterprise theatre.",
    points: [
      "Good for lean coordination",
      "Useful when clarity matters more than reporting",
      "Clear on what the product is not trying to do",
    ],
  },
];

export default function UseCasesPage() {
  return (
    <main className="min-h-screen bg-background">
      <BreadcrumbSchema
        items={[
          { name: "Home", item: absoluteUrl("/") },
          { name: "Use Cases", item: absoluteUrl("/use-cases") },
        ]}
      />
      <section className="border-b border-border/70">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="max-w-2xl">
            <Badge
              variant="outline"
              className="mb-4 rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
              Use cases
            </Badge>
            <HeroHeading
              firstLine="CHOOSE YOUR"
              secondLine="WORK SHAPE"
              size="large"
              className="mb-5"
            />
            <p className="text-base leading-7 text-muted-foreground sm:text-lg">
              BlendLines uses one core workflow, but the emphasis changes
              depending on whether you are delivering client work, planning your
              own life, or keeping a small queue visible for a team.
            </p>
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-3">
          {useCases.map((item) => (
            <Card key={item.title} className="border-border/70">
              <CardHeader className="gap-4">
                <div className="flex size-12 items-center justify-center rounded-xl bg-brand/12 text-brand">
                  <item.icon className="size-5" />
                </div>
                <div className="space-y-2">
                  <CardTitle className="text-2xl tracking-[-0.03em]">
                    {item.title}
                  </CardTitle>
                  <CardDescription className="text-sm leading-6">
                    {item.description}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {item.points.map((point) => (
                    <li
                      key={point}
                      className="text-sm leading-6 text-muted-foreground">
                      {point}
                    </li>
                  ))}
                </ul>
                <Button asChild variant="outline" className="w-full justify-between">
                  <Link href={item.href}>
                    Explore {item.title.toLowerCase()}
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
