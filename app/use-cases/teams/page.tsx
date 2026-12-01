import type { Metadata, Viewport } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Clock,
  Sparkles,
  Users,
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
  title: "For Small Teams - Lightweight Coordination",
  description:
    "BlendLines is best for small-team coordination when you want a visible queue and cleaner prioritization, not enterprise workflow machinery.",
  path: "/use-cases/teams",
  ogEyebrow: "For Small Teams",
  keywords: [
    "small team planning",
    "lightweight team coordination",
    "team task queue",
    "simple work tracking",
  ],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const goodToday = [
  {
    icon: Users,
    title: "Clear queue ownership",
    description:
      "Useful when a founder, operator, or team lead needs one visible queue of what is active, waiting, or finished.",
  },
  {
    icon: Clock,
    title: "Fewer moving parts",
    description:
      "The workflow is intentionally small, which helps when a team needs a steady habit instead of another implementation project.",
  },
  {
    icon: Sparkles,
    title: "Help with fuzzy work",
    description:
      "AI breakdown is useful when requests arrive vague and someone needs to turn them into workable next steps.",
  },
];

const honestBoundaries = [
  "BlendLines is not claiming granular permissions, enterprise admin, or advanced reporting.",
  "It is strongest for lightweight coordination, triage, and keeping a small active queue visible.",
  "If your team needs heavy automation or department-scale process mapping, this is the wrong shape of tool.",
];

export default function TeamsPage() {
  return (
    <main className="min-h-screen bg-background">
      <BreadcrumbSchema
        items={[
          { name: "Home", item: absoluteUrl("/") },
          { name: "Use Cases", item: absoluteUrl("/use-cases") },
          { name: "Small Teams", item: absoluteUrl("/use-cases/teams") },
        ]}
      />
      <section className="border-b border-border/70">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)] lg:items-end lg:gap-16 lg:py-24">
          <div className="max-w-2xl">
            <Badge
              variant="outline"
              className="mb-4 rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
              Small teams
            </Badge>
            <HeroHeading
              firstLine="LIGHTWEIGHT TEAM"
              secondLine="COORDINATION"
              size="large"
              className="mb-5"
            />
            <p className="text-base leading-7 text-muted-foreground sm:text-lg">
              BlendLines is most believable for small teams that want a visible
              queue and cleaner prioritization. It is not pretending to be an
              enterprise workflow machine, and that restraint is part of the
              fit.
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
                Honest fit
              </Badge>
              <CardTitle className="text-2xl tracking-[-0.03em]">
                Best when the real need is visibility.
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                Think founder-led teams, small studios, or operators who need a
                clean place to stage work before it disappears into meetings and
                chat.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {honestBoundaries.map((item) => (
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
              Where it helps
            </Badge>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              Useful for lean teams, not layered org charts.
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
              The strongest use is keeping a small amount of active work visible
              and prioritised without adding another operations project on top
              of the real work.
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {goodToday.map((item) => (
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
        <div className="mx-auto max-w-4xl">
          <Card className="border-border/70 bg-background">
            <CardHeader className="gap-3">
              <Badge
                variant="outline"
                className="w-fit rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
                Boundary line
              </Badge>
              <CardTitle className="text-2xl tracking-[-0.03em]">
                Know when to use something heavier.
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                If your team needs advanced workload charts, role-based access,
                or automation layers, BlendLines should not try to bluff its way
                into that conversation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                "Good for a lean queue and simple prioritisation.",
                "Not the right fit for enterprise control surfaces.",
                "Better to be specific than to sound like every SaaS homepage from the last two years.",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <CircleAlert className="mt-0.5 size-4 text-muted-foreground" />
                  <p className="text-sm leading-6 text-muted-foreground">
                    {item}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
