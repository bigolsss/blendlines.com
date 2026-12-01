import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { HeroHeading, BlogHeading } from "@/components/ui/hero-heading";
import { ArrowLeft, Brain, Calendar, Clock, User, Zap } from "lucide-react";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";
import { BlogPostingSchema } from "@/components/seo/blog-posting-schema";
import { BreadcrumbSchema } from "@/components/seo/breadcrumb-schema";

export const metadata: Metadata = createPageMetadata({
  title:
    "Work Horse or Thinking Horse? The Existential Freelancer Question That Hit Me Over Lunch",
  description:
    "Hi! I'm otterolie, and I just had an existential crisis over a toasted cheese sandwich. Here's what I learned about being a work horse trying to think like a thinking horse.",
  path: "/blog/work-horse-vs-thinking-horse",
  type: "article",
  keywords: [
    "freelancer productivity",
    "work life balance",
    "freelance mindset",
    "productivity tips",
    "creative work",
    "freelance struggles",
  ],
  article: {
    author: "otterolie",
    publishedTime: "2024-08-25T00:00:00Z",
    section: "Productivity Experiments",
    tags: ["productivity", "work-life balance", "mindset"],
  },
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function WorkHorseThinkingHorse() {
  return (
    <div className="min-h-screen bg-background font-sans overflow-x-hidden">
      <BlogPostingSchema
        headline="Work Horse or Thinking Horse? The Existential Freelancer Question That Hit Me Over Lunch"
        description="Hi! I'm otterolie, and I just had an existential crisis over a toasted cheese sandwich. Here's what I learned about being a work horse trying to think like a thinking horse."
        datePublished="2024-08-25T00:00:00Z"
        author="otterolie"
        articleSection="Productivity Experiments"
        keywords={["freelancer productivity", "work life balance", "freelance mindset", "creative work"]}
        url={absoluteUrl("/blog/work-horse-vs-thinking-horse")}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", item: absoluteUrl("/") },
          { name: "Blog", item: absoluteUrl("/blog") },
          { name: "Work Horse or Thinking Horse?", item: absoluteUrl("/blog/work-horse-vs-thinking-horse") },
        ]}
      />
      {/* Responsive Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <article className="py-8 sm:py-12 md:py-16 lg:py-20">
          {/* Navigation */}
          <nav className="mb-16">
            <Link
              href="/blog"
              className="inline-flex items-center text-foreground hover:text-red-500 transition-colors duration-200 text-sm font-medium tracking-[0.05em] uppercase focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">
              <ArrowLeft className="w-4 h-4 mr-4" />
              Back to Blog
            </Link>
          </nav>

          {/* Hero GIF */}
          <div className="mb-16 flex justify-center">
            <Image
              src="https://media1.tenor.com/m/S6uVKCLzos0AAAAd/math-horse.gif"
              alt="Math horse - the perfect metaphor for work vs thinking"
              width={480}
              height={270}
              className="rounded-lg shadow-lg"
              unoptimized
            />
          </div>

          {/* BOLD Typographic Hero */}
          <header className="mb-32">
            {/* Category Tag - Swiss Red */}
            <div className="mb-16">
              <span className="inline-block bg-red-500 text-white px-6 py-3 text-sm font-bold tracking-[0.1em] uppercase">
                Freelance Philosophy
              </span>
            </div>

            {/* MASSIVE Main Headline - True Swiss Scale */}
            <HeroHeading
              firstLine="WORK HORSE OR"
              secondLine="THINKING HORSE?"
              size="large"
              className="leading-[0.85] mb-8 tracking-[-0.02em]"
            />

            {/* Asymmetrical Subtitle Placement */}
            <div className="ml-auto max-w-lg">
              <p className="text-lg md:text-xl font-medium leading-relaxed mb-6 text-foreground">
                (The Existential Question That Hit Me Over Lunch)
              </p>

              <p className="text-base leading-relaxed mb-8 max-w-[50ch] text-foreground">
                A boss I know once told a colleague: "You're either a work horse
                or a thinking horse. You can't be both." This came up over lunch
                yesterday while I was mid-chew on a toasted cheese sandwich.
              </p>
            </div>

            {/* Article Meta - Clean Typography */}
            <div className="flex flex-wrap items-center gap-8 text-xs text-muted-foreground font-medium tracking-[0.05em] uppercase border-t border-gray-900 pt-8 mt-16">
              <div className="flex items-center gap-3">
                <User className="w-4 h-4" />
                <span>otterolie</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4" />
                <time dateTime="2024-08-25">August 25, 2024</time>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4" />
                <span>10 min read</span>
              </div>
            </div>
          </header>

          {/* Article Content - 8px Grid Aligned */}
          <div className="space-y-32">
            {/* Impact Opening - Swiss Red Block */}
            <section className="bg-red-500 text-white p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <p className="text-xl md:text-2xl font-medium leading-relaxed max-w-[50ch]">
                Toasted cheese and Serrano ham—the good stuff the company
                supplies when business is slow enough that ham counts as a perk.
                My colleague dropped the "horse" line casually and I had a minor
                existential crisis mid-chew.
              </p>
            </section>

            {/* The Switch Problem */}
            <section className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-16 items-start">
              <div>
                <BlogHeading className="text-foreground md:text-slate-900">
                  THE SWITCH PROBLEM
                </BlogHeading>
              </div>
              <div className="space-y-8">
                <p className="text-lg leading-relaxed max-w-[60ch] text-foreground md:text-slate-700">
                  Because the line sounds right but isn't. Obviously you need to
                  do both. You need to think about what to build, and then you
                  need to build it. But the boss is onto something real, because
                  most freelancers are terrible at switching between the two.
                  They get stuck in one mode and it costs them.
                </p>

                <p className="text-lg leading-relaxed max-w-[60ch] text-foreground md:text-slate-700 font-bold uppercase tracking-tight">
                  Here's what getting stuck looks like.
                </p>
              </div>
            </section>

            {/* The Work Horse */}
            <section className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-16 items-start">
              <div>
                <BlogHeading className="text-foreground md:text-slate-900">
                  THE WORK HORSE
                </BlogHeading>
                <div className="space-y-6">
                  <p className="text-lg leading-relaxed max-w-[55ch] text-foreground md:text-slate-700">
                    The work horse answers emails, sends invoices, fixes the
                    thing that broke, responds to messages, carries twenty doors
                    out of a basement and hauls a kitchen bench up to the third
                    floor with a rope, then realises he hasn't eaten since the
                    day before.
                  </p>
                  <div className="bg-gray-100 p-6 border-l-4 border-red-500">
                    <p className="text-base font-medium leading-relaxed max-w-[50ch] text-foreground md:text-slate-700">
                      That was me this morning, by the way. Got so deep into
                      batch-processing content updates that I forgot humans need
                      food. I did remember coffee, but only because my studio
                      companion poured it for me. Partial credit.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-black text-white p-8 sm:p-12">
                <h3 className="text-2xl font-bold mb-6 tracking-[0.05em] uppercase border-b border-gray-700 pb-4">
                  WORK HORSE FEELINGS:
                </h3>
                <ul className="space-y-4 text-sm leading-relaxed">
                  <li className="flex gap-4">
                    <span className="text-red-500 font-black">→</span>
                    <span>Disciplined</span>
                  </li>
                  <li className="flex gap-4">
                    <span className="text-red-500 font-black">→</span>
                    <span>Productive (Maybe)</span>
                  </li>
                  <li className="flex gap-4">
                    <span className="text-red-500 font-black">→</span>
                    <span>Starving at 2 PM</span>
                  </li>
                </ul>
              </div>
            </section>

            {/* The Thinking Horse Trap */}
            <section className="bg-red-500 text-white p-16 -mx-8 md:mx-0">
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-16 items-start">
                <div>
                  <BlogHeading className="uppercase">
                    THE THINKING HORSE
                  </BlogHeading>
                  <p className="text-lg mt-4 opacity-90">
                    (Procrastination in a Fancy Suit)
                  </p>
                </div>

                <div className="space-y-8">
                  <p className="text-xl font-medium leading-relaxed">
                    The thinking horse spends six hours researching productivity
                    systems instead of being productive. He plans the perfect
                    approach for days before starting imperfectly. He tweaks
                    workflows because tweaking feels like progress.
                  </p>
                  <div className="bg-red-600 p-8 border-l-8 border-white">
                    <p className="text-lg leading-relaxed">
                      I once built an entire task management app (this one,{" "}
                      <Link href="/" className="underline font-bold">
                        BlendLines
                      </Link>
                      ) as a way of procrastinating on the work it was supposed
                      to help me organise. That's thinking horse taken to its
                      logical, absurd conclusion.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* The Breakthrough */}
            <section className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-16 items-start">
              <div>
                <BlogHeading className="text-foreground md:text-slate-900">
                  THE BREAKTHROUGH
                </BlogHeading>
                <p className="text-lg text-muted-foreground max-w-[50ch]">
                  (It was only going to come from doing)
                </p>
              </div>

              <div className="space-y-8">
                <p className="text-lg leading-relaxed max-w-[60ch] text-foreground md:text-slate-700">
                  I stumbled onto this when I made a photography magazine. I'd
                  been to Georgia, taken a bunch of photos, and had this idea to
                  turn them into a printed publication. For weeks it lived in
                  thinking horse territory. What's the right paper stock? Should
                  I learn InDesign? Can I actually pull this off?
                </p>

                <div className="bg-gray-100 p-8 border-l-8 border-black">
                  <p className="text-xl font-bold leading-tight mb-4">
                    THEN ONE WEEKEND I JUST STARTED.
                  </p>
                  <p className="text-base leading-relaxed text-foreground md:text-slate-700">
                    The whole thing was done in about fifteen hours, including
                    test prints and picking up a laser printer I've barely
                    touched since the initial fifty orders went out.
                  </p>
                </div>

                <p className="text-lg leading-relaxed max-w-[60ch] text-foreground md:text-slate-700">
                  Taking the photos wasn't hard. The layout wasn't hard. Setting
                  up a web store wasn't hard. The only hard part had been
                  believing I could do it, and that belief was never going to
                  come from more thinking. It was only going to come from doing.
                </p>
              </div>
            </section>

            {/* The Boss's Half Truth */}
            <section className="bg-black text-white p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-16 items-start">
                <div>
                  <h2 className="text-4xl md:text-5xl font-black leading-[0.9] mb-4 tracking-[-0.02em] text-white">
                    THE BOSS WAS HALF RIGHT
                  </h2>
                </div>

                <div className="space-y-8">
                  <p className="text-lg opacity-90 leading-relaxed max-w-[45ch]">
                    In any given moment, you really can't be both. Trying to
                    execute and question your execution simultaneously is how
                    you produce mediocre work slowly.
                  </p>
                  <p className="text-lg opacity-90 leading-relaxed max-w-[45ch]">
                    When you're writing code or hauling furniture or designing a
                    layout, thinking about whether you should be doing it at all
                    is poison. And when you're deciding what matters next
                    quarter, answering emails is just hiding.
                  </p>
                </div>
              </div>
            </section>

            {/* The Fix */}
            <section className="bg-yellow-400 p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <div className="max-w-[60ch]">
                <BlogHeading className="uppercase text-foreground">
                  THE FIX
                </BlogHeading>
                <p className="text-xl font-medium leading-relaxed text-foreground mb-8">
                  The fix, to the extent there is one, is embarrassingly simple.
                  I set timers.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white p-8 border-4 border-black">
                    <div className="flex items-center gap-3 mb-4">
                      <Zap className="w-6 h-6 text-red-500" />
                      <h4 className="font-black uppercase tracking-tighter">
                        WORK HORSE
                      </h4>
                    </div>
                    <p className="text-sm font-bold">25–45 MINUTES</p>
                    <p className="text-xs mt-2 opacity-70">
                      Pure execution. No second-guessing allowed.
                    </p>
                  </div>

                  <div className="bg-white p-8 border-4 border-black">
                    <div className="flex items-center gap-3 mb-4">
                      <Brain className="w-6 h-6 text-blue-500" />
                      <h4 className="font-black uppercase tracking-tighter">
                        THINKING HORSE
                      </h4>
                    </div>
                    <p className="text-sm font-bold">15–30 MINUTES</p>
                    <p className="text-xs mt-2 opacity-70">
                      Permitted to question everything.
                    </p>
                  </div>
                </div>

                <p className="text-base font-medium leading-relaxed mt-12 text-foreground">
                  It falls apart regularly. Last week I set a work horse timer
                  and spent forty minutes choosing fonts for a client site. Not
                  exactly the focused execution I was going for.
                </p>
              </div>
            </section>

            {/* Shift Gears */}
            <section>
              <header className="mb-24">
                <BlogHeading className="text-5xl md:text-7xl mb-16 max-w-[15ch] text-foreground md:text-slate-900">
                  SHIFT GEARS
                </BlogHeading>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
                <div>
                  <p className="text-lg leading-relaxed max-w-[55ch] text-foreground md:text-slate-700">
                    The two modes aren't opposed. They're sequential. You think,
                    then you work, then you think again. The thinking tells you
                    where to aim. The working tells you what you got wrong.
                  </p>
                </div>
                <div>
                  <p className="text-lg leading-relaxed max-w-[55ch] text-foreground md:text-slate-700">
                    Neither is useful without the other, and the hard skill
                    isn't being good at either one. It's knowing when to shift
                    gears. Otherwise you're either running hard in the wrong
                    direction or staring at the map while everyone else gets
                    moving.
                  </p>
                </div>
              </div>
            </section>

            {/* Developer Horse GIF */}
            <div className="my-32 flex justify-center">
              <Image
                src="https://media1.tenor.com/m/Ev_Zlnn-niMAAAAC/horse-developer.gif"
                alt="Horse developer - when you're trying to code but also overthinking everything"
                width={480}
                height={270}
                className="rounded-lg shadow-lg"
                unoptimized
              />
            </div>

            {/* Contact Section */}
            <section className="bg-gray-100 p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <div className="max-w-[60ch]">
                <BlogHeading className="uppercase text-foreground">
                  WHAT ABOUT YOU?
                </BlogHeading>
                <p className="text-xl font-medium leading-relaxed text-foreground mb-6 text-foreground">
                  Are you running hard in the wrong direction or staring at the
                  map?
                </p>
                <p className="text-base font-medium leading-relaxed text-foreground">
                  Hit me up on X at{" "}
                  <a
                    href="https://x.com/otterolie"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-2 underline-offset-2 font-bold hover:text-red-500 transition-colors duration-200">
                    @otterolie
                  </a>
                  . I'd love to hear how other freelancers handle this eternal
                  struggle.
                </p>
              </div>
            </section>

            {/* Final CTA - Maximum Impact */}
            <section className="bg-red-500 text-white p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-16 items-center">
                <div>
                  <BlogHeading className="text-4xl md:text-6xl text-white">
                    NEED HELP SWITCHING GEARS?
                  </BlogHeading>
                  <p className="text-lg leading-relaxed mb-8 opacity-90 max-w-[55ch]">
                    I built BlendLines specifically for this. It's simple enough
                    that it doesn't become a "thinking horse" trap, but powerful
                    enough to handle the "work horse" grind.
                  </p>
                </div>

                <div className="flex justify-start md:justify-end">
                  <Button
                    asChild
                    className="bg-white text-foreground hover:bg-gray-100 text-xl px-12 py-8 font-black tracking-[0.05em] uppercase transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-red-500 rounded-none border-b-8 border-black">
                    <Link href="/">Try BlendLines Free</Link>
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
