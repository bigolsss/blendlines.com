import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Cloud,
  Smartphone,
  Trophy,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroHeading, BlogHeading } from "@/components/ui/hero-heading";
import { BlogPostingSchema } from "@/components/seo/blog-posting-schema";
import { BreadcrumbSchema } from "@/components/seo/breadcrumb-schema";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";

const POST_PATH = "/blog/i-forgot-to-tell-users-to-sign-in";
const POST_TITLE =
  "Someone Messaged Me Because They Lost Their Tasks (So I Gamified Onboarding and Fixed Mobile)";
const POST_DESCRIPTION =
  "A real user DM'd me because they had no idea you needed to sign in with Google to save tasks on BlendLines. Here's how one awkward message triggered a full mobile overhaul, 500 XP onboarding quests, and a few embarrassing bug fixes.";

export const metadata: Metadata = createPageMetadata({
  title: POST_TITLE,
  description: POST_DESCRIPTION,
  path: POST_PATH,
  type: "article",
  keywords: [
    "free kanban board for freelancers",
    "mobile task management app",
    "gamified onboarding UX",
    "freelancer client update portal",
    "lightweight trello alternative",
    "indie SaaS lessons",
  ],
  article: {
    author: "Ollie Micek",
    publishedTime: "2026-12-01T00:00:00Z",
    modifiedTime: "2026-12-01T00:00:00Z",
    section: "Developer Diary",
    tags: ["indie dev", "UX fixes", "gamification", "mobile"],
  },
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function ForgotToTellUsersToSignInPost() {
  return (
    <div className="min-h-screen bg-background font-sans overflow-x-hidden">
      <BlogPostingSchema
        headline={POST_TITLE}
        description={POST_DESCRIPTION}
        datePublished="2026-12-01T00:00:00Z"
        dateModified="2026-12-01T00:00:00Z"
        author="Ollie Micek"
        articleSection="Developer Diary"
        keywords={[
          "free kanban board for freelancers",
          "mobile task management app",
          "gamified onboarding",
          "client update portal",
          "lightweight trello alternative",
        ]}
        url={absoluteUrl(POST_PATH)}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", item: absoluteUrl("/") },
          { name: "Blog", item: absoluteUrl("/blog") },
          { name: "Sorry About Your Tasks", item: absoluteUrl(POST_PATH) },
        ]}
      />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <article className="py-8 sm:py-12 md:py-16 lg:py-20">
          {/* Navigation */}
          <nav className="mb-12 sm:mb-16" aria-label="Breadcrumb">
            <Link
              href="/blog"
              className="inline-flex items-center text-sm font-medium uppercase tracking-[0.05em] text-foreground transition-colors duration-200 hover:text-[var(--brand)] focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
              <ArrowLeft className="mr-3 h-4 w-4" />
              Back to Blog
            </Link>
          </nav>

          {/* Hero */}
          <header className="mb-16 sm:mb-24">
            <div className="mb-8 sm:mb-12">
              <span className="inline-block bg-[var(--brand)] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-[var(--brand-foreground)] sm:text-sm">
                Developer Diary
              </span>
            </div>

            <HeroHeading
              firstLine="SORRY ABOUT"
              secondLine="YOUR TASKS"
              size="large"
              className="mb-8 leading-[0.88] tracking-[-0.02em]"
            />

            <div className="ml-auto max-w-lg">
              <p className="mb-5 text-lg font-semibold leading-relaxed text-foreground md:text-xl">
                (Or: How One Polite DM Exposed Four Embarrassing UX Bugs)
              </p>

              <p className="mb-8 max-w-[52ch] text-base leading-relaxed text-muted-foreground">
                Someone messaged me this week to say they loved{" "}
                <Link href="/" className="font-semibold text-foreground underline underline-offset-4 hover:text-[var(--brand)]">
                  BlendLines
                </Link>{" "}
                — right up until they refreshed the page and realised they had
                never signed in with Google. Look, in my head it was completely
                obvious. On their screen, it was a mystery circle with zero
                words next to it.
              </p>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-6 border-t border-border pt-6 text-xs font-medium uppercase tracking-[0.05em] text-muted-foreground sm:gap-8">
              <div className="flex items-center gap-2.5">
                <User className="h-4 w-4" />
                <span>Ollie Micek</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4" />
                <time dateTime="2026-12-01">December 1, 2026</time>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4" />
                <span>6 min read</span>
              </div>
            </div>
          </header>

          {/* Body */}
          <div className="space-y-16 sm:space-y-24">
            {/* Opening callout */}
            <section className="rounded-2xl bg-[var(--brand)] p-7 text-[var(--brand-foreground)] sm:p-12">
              <p className="max-w-[54ch] text-lg font-medium leading-relaxed sm:text-2xl">
                Nothing humbles an indie developer faster than watching a real
                human use the app you&apos;ve stared at for six months. Turns
                out &ldquo;minimalist UI&rdquo; is developer Latin for &ldquo;I
                hid the most important button in the whole product.&rdquo;
              </p>
            </section>

            {/* Section 1: The Mystery Circle */}
            <section className="grid grid-cols-1 items-start gap-8 md:grid-cols-[2fr_3fr] md:gap-12">
              <div>
                <BlogHeading className="text-foreground">
                  THE MYSTERY CIRCLE
                </BlogHeading>
              </div>
              <div className="space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
                <p>
                  When I originally built{" "}
                  <Link
                    href="/blog/building-blendlines-a-developers-journal"
                    className="font-medium text-foreground underline underline-offset-4 hover:text-[var(--brand)]">
                    BlendLines as a procrastination project
                  </Link>
                  , I wanted people to jump straight onto the Kanban board
                  without hitting a wall of &ldquo;ENTER YOUR WORK EMAIL AND
                  BLOOD TYPE&rdquo; popups.
                </p>
                <p>
                  Great idea! Except I went so far in the opposite direction
                  that the sign-in button was a tiny anonymous person icon in
                  the corner — and on mobile, the little &ldquo;Sign in&rdquo;
                  tooltip was literally set to <code className="rounded bg-secondary px-1.5 py-0.5 text-sm text-foreground">hidden</code>.
                </p>
                <p>
                  Meanwhile, the bottom &ldquo;Demo Mode&rdquo; banner started
                  collapsed by default. So a brand-new user could happily plan
                  their whole week, rename their client tags, drag things
                  around… and have absolutely zero clue they were in temporary
                  guest mode.
                </p>
                <div className="rounded-xl border border-border bg-card p-5">
                  <p className="text-sm font-semibold text-foreground">
                    The fix (now live):
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--chart-3)]" />
                      <span>
                        A real, unmistakable <strong className="text-foreground">Save with Google</strong> button in the header (with the actual Google logo, not a cryptic silhouette).
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--chart-3)]" />
                      <span>
                        A calm top banner in guest mode that counts your local edits live and tells you straight up: sign in with Google to save &amp; sync.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--chart-3)]" />
                      <span>
                        Automatic guest-to-account migration — your board snapshot survives reloads and Google OAuth redirects, then imports straight into your new account.
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Section 2: Mobile Drag-and-Drop Fiction */}
            <section className="grid grid-cols-1 items-start gap-8 md:grid-cols-[2fr_3fr] md:gap-12">
              <div>
                <BlogHeading className="text-foreground">
                  MOBILE WAS A CRIME SCENE
                </BlogHeading>
              </div>
              <div className="space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
                <p>
                  Since I was already auditing everything, I opened BlendLines
                  on an actual phone instead of just squinting at Chrome
                  DevTools. Within thirty seconds I had a mild cold sweat.
                </p>
                <p>
                  First: HTML5 drag-and-drop does not work on iOS Safari or
                  Android Chrome. And there was no other way to move a card from{" "}
                  <strong className="text-foreground">To Do</strong> to{" "}
                  <strong className="text-foreground">In Progress</strong> or{" "}
                  <strong className="text-foreground">Done</strong>. Mobile
                  users were basically looking at a museum exhibit of their own
                  unfinished tasks.
                </p>
                <p>
                  Second: half the card buttons lived behind{" "}
                  <code className="rounded bg-secondary px-1.5 py-0.5 text-sm text-foreground">group-hover</code>,
                  the tag colour trigger was an 8×8 pixel dot designed for
                  precision surgeons, and setting a due date called{" "}
                  <code className="rounded bg-secondary px-1.5 py-0.5 text-sm text-foreground">window.prompt()</code>{" "}
                  like it was 2004.
                </p>
                <p>
                  Third — and this one hurts — my CSS had a media query shrinking{" "}
                  <code className="rounded bg-secondary px-1.5 py-0.5 text-sm text-foreground">.text-xs</code>{" "}
                  down to <code className="rounded bg-secondary px-1.5 py-0.5 text-sm text-foreground">0.6rem</code> on small phones. That&apos;s about 7.8 pixels. Ants could read it. Humans could not.
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-card p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-foreground">
                      <Smartphone className="h-4 w-4 text-[var(--brand)]" />
                      <span>Sticky Column Switcher</span>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Tap between To Do, In Progress, Review, and Done at the
                      top of the board — synced smoothly with horizontal swipes.
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-card p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-foreground">
                      <Cloud className="h-4 w-4 text-[var(--chart-2)]" />
                      <span>1-Tap Move &amp; Real Menus</span>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Every card now has a thumb-friendly advance button, a full
                      Move menu, real Save/Cancel edit buttons, and an inline
                      calendar date picker.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 3: Gamifying Onboarding */}
            <section className="rounded-2xl border border-border bg-primary p-7 text-primary-foreground sm:p-12">
              <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_2fr]">
                <div>
                  <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                    <Trophy className="h-3.5 w-3.5 text-[var(--brand)]" />
                    500 XP Total
                  </div>
                  <BlogHeading className="text-primary-foreground">
                    SO I ADDED XP QUESTS
                  </BlogHeading>
                </div>

                <div className="space-y-5 text-base leading-relaxed text-primary-foreground/85">
                  <p>
                    If a green cartoon owl can bully millions of adults into
                    learning Spanish verb conjugations at 11:58 PM, I figured
                    BlendLines could at least hand out some dopamine for
                    learning how a task board works.
                  </p>
                  <p>
                    Instead of forcing you through a 12-step popup tour that
                    everyone rage-clicks &ldquo;Skip&rdquo; on, there&apos;s now
                    a lightweight <strong className="text-primary-foreground">Board Quests</strong>{" "}
                    tracker tucked neatly out of the way. Every real action you
                    take earns XP and levels you up across five ranks:
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {[
                      "Newcomer (0 XP)",
                      "Organizer (100 XP)",
                      "Flow Builder (225 XP)",
                      "Client Pro (375 XP)",
                      "Board Master (500 XP)",
                    ].map((rank) => (
                      <span
                        key={rank}
                        className="rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-xs font-semibold text-primary-foreground">
                        {rank}
                      </span>
                    ))}
                  </div>
                  <p>
                    Add a task (+50 XP). Tag a client (+50 XP). Filter your
                    focus (+50 XP). Break a messy brief into subtasks or let AI
                    draft the steps (+75 XP). Ship something to Done (+75 XP).
                    And yes — <strong className="text-primary-foreground">signing in with Google to save your board earns +75 XP</strong>, with a 1-tap button right inside the quest card so nobody forgets ever again.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 4: The Confessional Bug */}
            <section className="grid grid-cols-1 items-start gap-8 md:grid-cols-[2fr_3fr] md:gap-12">
              <div>
                <BlogHeading className="text-foreground">
                  ONE MORE CONFESSION
                </BlogHeading>
              </div>
              <div className="space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
                <p>
                  While checking the database sync code, I found an{" "}
                  <code className="rounded bg-secondary px-1.5 py-0.5 text-sm text-foreground">
                    if (ops.length &lt;= 3)
                  </code>{" "}
                  statement with… no <code className="rounded bg-secondary px-1.5 py-0.5 text-sm text-foreground">else</code> branch.
                  If you updated four or more tasks in the same quick burst,
                  BlendLines politely nodded, smiled, and threw them into the
                  void. That is also fixed now.
                </p>
                <p>
                  Oh, and on our{" "}
                  <Link
                    href="/demo"
                    className="font-medium text-foreground underline underline-offset-4 hover:text-[var(--brand)]">
                    interactive demo page
                  </Link>
                  , the tag filter buttons changed colour nicely when clicked
                  without actually filtering any tasks. Classic vibes-based
                  engineering. Fixed as well.
                </p>
                <p>
                  If you&apos;re a freelancer juggling client work and personal
                  admin — or you just want a{" "}
                  <Link
                    href="/use-cases/freelancers"
                    className="font-medium text-foreground underline underline-offset-4 hover:text-[var(--brand)]">
                    calm Trello alternative with built-in client update links
                  </Link>{" "}
                  — give the new board a spin. See if you can speedrun all 500
                  XP in under two minutes, and if you spot anything else weird,
                  DM me on X at{" "}
                  <a
                    href="https://x.com/bigols"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-foreground underline underline-offset-4 hover:text-[var(--brand)]">
                    @bigols
                  </a>
                  . Apparently bullying me in DMs is the fastest way to get a
                  feature shipped.
                </p>
              </div>
            </section>

            {/* Final CTA */}
            <section className="rounded-2xl bg-[var(--brand)] p-7 text-[var(--brand-foreground)] sm:p-12">
              <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[2fr_1fr]">
                <div>
                  <BlogHeading className="text-3xl text-[var(--brand-foreground)] sm:text-5xl">
                    SPEEDRUN 500 XP
                  </BlogHeading>
                  <p className="mt-4 max-w-[52ch] text-base leading-relaxed opacity-90 sm:text-lg">
                    Try BlendLines free on phone or desktop — no credit card, no
                    heavy setup, and now very obvious Google sign-in so your
                    tasks actually stay saved.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row md:flex-col md:items-end">
                  <Button
                    asChild
                    size="lg"
                    className="h-12 bg-background px-7 text-sm font-bold uppercase tracking-wide text-foreground hover:bg-background/90">
                    <Link href="/">
                      Open the Board
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="h-11 border-white/40 bg-transparent text-xs font-semibold uppercase tracking-wide text-white hover:bg-white/10 hover:text-white">
                    <Link href="/features">See All Features</Link>
                  </Button>
                </div>
              </div>
            </section>
          </div>
        </article>
      </div>
    </div>
  );
}
