import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HeroHeading, BlogHeading } from "@/components/ui/hero-heading";
import { ArrowLeft, Calendar, Clock, User, Zap, AlertTriangle, Coffee, Code, Rocket, Terminal } from "lucide-react";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";
import { BlogPostingSchema } from "@/components/seo/blog-posting-schema";
import { BreadcrumbSchema } from "@/components/seo/breadcrumb-schema";

export const metadata: Metadata = createPageMetadata({
  title: "Building BlendLines: The Procrastination Project That Actually Worked",
  description: "I started building BlendLines to avoid real work. Now it's a real thing that people use. Here's what that journey looked like.",
  path: "/blog/building-blendlines-a-developers-journal",
  type: "article",
  keywords: [
    "indie developer journey",
    "side project development",
    "building a SaaS",
    "task management development",
    "freelance productivity tools",
  ],
  article: {
    author: "Ollie Micek",
    publishedTime: "2026-05-07T00:00:00Z",
    section: "Developer Diary",
    tags: ["indie dev", "side project", "SaaS building"],
  },
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function BuildingBlendLines() {
  return (
    <div className="min-h-screen bg-background font-sans overflow-x-hidden">
      <BlogPostingSchema
        headline="Building BlendLines: The Procrastination Project That Actually Worked"
        description="I started building BlendLines to avoid real work. Now it's a real thing that people use. Here's what that journey looked like."
        datePublished="2026-05-07T00:00:00Z"
        author="Ollie Micek"
        articleSection="Developer Diary"
        keywords={["indie developer journey", "side project development", "building a SaaS", "freelance productivity tools"]}
        url={absoluteUrl("/blog/building-blendlines-a-developers-journal")}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", item: absoluteUrl("/") },
          { name: "Blog", item: absoluteUrl("/blog") },
          { name: "Building BlendLines", item: absoluteUrl("/blog/building-blendlines-a-developers-journal") },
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

          {/* BOLD Typographic Hero */}
          <header className="mb-32">
            {/* Category Tag - Swiss Red */}
            <div className="mb-16">
              <span className="inline-block bg-red-500 text-white px-6 py-3 text-sm font-bold tracking-[0.1em] uppercase">
                Developer Diary
              </span>
            </div>

            {/* MASSIVE Main Headline - True Swiss Scale */}
            <HeroHeading
              firstLine="BUILDING"
              secondLine="BLENDLINES"
              size="large"
              className="leading-[0.85] mb-8 tracking-[-0.02em]"
            />

            {/* Asymmetrical Subtitle Placement */}
            <div className="ml-auto max-w-lg">
              <p className="text-lg md:text-xl font-medium leading-relaxed mb-6 text-foreground">
                (A Procrastination Project That Somehow Became Real)
              </p>

              <p className="text-base leading-relaxed text-gray-700 mb-8 max-w-[50ch]">
                Right, so I started building BlendLines because I was avoiding
                actual client work. Classic freelancer behaviour: build a tool to manage
                your work instead of doing the work. Turns out, I'm not the only
                one who needed this thing.
              </p>
            </div>

            {/* Article Meta - Clean Typography */}
            <div className="flex flex-wrap items-center gap-8 text-xs text-muted-foreground font-medium tracking-[0.05em] uppercase border-t border-gray-900 pt-8 mt-16">
              <div className="flex items-center gap-3">
                <User className="w-4 h-4" />
                <span>Ollie Micek</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4" />
                <time dateTime="2026-05-07">May 7, 2026</time>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4" />
                <span>7 min read</span>
              </div>
            </div>
          </header>

          {/* Article Content - 8px Grid Aligned */}
          <div className="space-y-32">
            {/* Impact Opening - Swiss Red Block */}
            <section className="bg-red-500 text-white p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <p className="text-xl md:text-2xl font-medium leading-relaxed max-w-[50ch]">
                Let me be clear about something: I didn't set out to build a task
                management app. I set out to procrastinate on building everything else.
                But somewhere between the first commit and "oh shit, people are using
                this," it became a real thing.
              </p>
            </section>

            {/* The Origin Story */}
            <section className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-16 items-start">
              <div>
                <BlogHeading className="text-foreground md:text-slate-900">
                  HOW IT STARTED
                </BlogHeading>
              </div>
              <div className="space-y-8">
                <p className="text-lg leading-relaxed max-w-[60ch] text-foreground md:text-slate-700">
                  Last year I was drowning in tasks. Had client work piling up,
                  personal projects going nowhere, and one of those lists on my phone
                  had grown to about 50 items. You know the type—where half the
                  things are already done but you're scared to delete them just in
                  case.
                </p>

                <div className="bg-gray-100 p-8 border-l-8 border-black">
                  <p className="text-base leading-relaxed max-w-[55ch] font-medium text-foreground md:text-slate-700">
                    The honest truth: I should have just sat down and worked through
                    my tasks. But instead, I thought "what if I build something to
                    organise my tasks?" Classic thinking horse behaviour. The sort of
                    thing I wrote a whole blog post about.
                  </p>
                </div>

                <p className="text-lg leading-relaxed max-w-[60ch] text-foreground md:text-slate-700">
                  So I opened my editor, created a new repo, and started coding.
                  Figured I'd knock out a simple kanban board in a weekend. You
                  can probably guess how that went.
                </p>
              </div>
            </section>

            {/* The Reality of Building */}
            <section className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-16 items-start">
              <div>
                <BlogHeading className="text-foreground md:text-slate-900">
                  THE REALITY OF BUILDING YOUR OWN TOOLS
                </BlogHeading>

                <div className="space-y-6">
                  <p className="text-lg leading-relaxed max-w-[55ch] text-foreground md:text-slate-700">
                    Three things happened that I should have expected but absolutely
                    did not.
                  </p>
                </div>
              </div>

              <div className="bg-black text-white p-8 sm:p-12">
                <h3 className="text-2xl font-bold mb-6 tracking-[0.05em] uppercase border-b border-gray-700 pb-4">
                  What Actually Happened:
                </h3>
                <ul className="space-y-4 text-sm leading-relaxed">
                  <li className="flex gap-4">
                    <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-1" />
                    <span>Weekend project took 3 months</span>
                  </li>
                  <li className="flex gap-4">
                    <Code className="w-4 h-4 text-red-500 flex-shrink-0 mt-1" />
                    <span>Broke it 47 times fixing 1 thing</span>
                  </li>
                  <li className="flex gap-4">
                    <Coffee className="w-4 h-4 text-red-500 flex-shrink-0 mt-1" />
                    <span>Drank coffee that could fill a small lake</span>
                  </li>
                  <li className="flex gap-4">
                    <Zap className="w-4 h-4 text-red-500 flex-shrink-0 mt-1" />
                    <span>Actually shipped something. Somehow.</span>
                  </li>
                </ul>
              </div>
            </section>

            {/* Phase 1 - The MVP */}
            <section className="bg-red-500 text-white p-16 -mx-8 md:mx-0">
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-16 items-start">
                <div>
                  <BlogHeading className="uppercase">
                    PHASE 1
                  </BlogHeading>
                  <p className="text-lg mt-4 opacity-90">
                    (What I Thought Would Be Everything)
                  </p>
                </div>

                <div className="space-y-8">
                  <p className="text-xl font-medium leading-relaxed">
                    The first version was ugly but functional. Four columns, drag and
                    drop, and a database that I'm pretty sure was held together with
                    hope and duct tape. But it worked. I could move tasks around and
                    feel productive without actually being productive.
                  </p>

                  <div className="bg-red-600 p-8 border-l-8 border-white">
                    <p className="text-lg leading-relaxed">
                      Here's the funny part: I started using it. Like, actually
                      using it. Not just testing it or showing it to people saying
                      "look at this thing I built." But really, properly using it
                      to organise my work.
                    </p>
                  </div>

                  <p className="text-xl font-medium leading-relaxed">
                    And then other people wanted to use it. Which was terrifying.
                  </p>
                </div>
              </div>
            </section>

            {/* The First Users */}
            <section className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-16 items-start">
              <div>
                <BlogHeading className="text-foreground md:text-slate-900">
                  THE FIRST USERS
                </BlogHeading>
                <p className="text-lg text-muted-foreground max-w-[50ch]">
                  (Strangers who weren't my mum)
                </p>
              </div>

              <div className="space-y-8">
                <p className="text-lg leading-relaxed max-w-[60ch] text-foreground md:text-slate-700">
                  I shared it on X a bit, sent it to some freelancer mates, and
                  suddenly had actual users. Real people with real tasks who expected
                  this thing to not fall over every Tuesday. That's when the real
                  work started.
                </p>

                <div className="bg-gray-100 p-6 border-l-4 border-red-500">
                  <p className="text-base leading-relaxed max-w-[55ch] font-medium text-foreground md:text-slate-700">
                    First bug report came in at 11:47 PM on a Saturday. I was
                    eating cereal in bed, watching TV, and I get this notification:
                    "drag drop broken." There is no feeling quite like realising
                    you've shipped broken code to strangers.
                  </p>
                </div>

                <p className="text-lg leading-relaxed max-w-[60ch] text-foreground md:text-slate-700">
                  Fixed it in about 20 minutes. But that's when it hit me: this
                  isn't just my procrastination toy anymore. It's something people
                  rely on.
                </p>
              </div>
            </section>

            {/* Phase 2 - Adding Features */}
            <section>
              <header className="mb-24">
                <BlogHeading className="text-foreground md:text-slate-900">
                  PHASE 2: ADDING THE ACTUAL USEFUL STUFF
                </BlogHeading>
                <p className="text-lg text-muted-foreground max-w-[50ch]">
                  (And learning when to stop)
                </p>
              </header>

              <div className="space-y-24">
                {/* Feature 1 */}
                <div className="grid grid-cols-1 md:grid-cols-[1fr_3fr] gap-16">
                  <div className="bg-black text-white p-8 h-fit mb-8 md:mb-0">
                    <div className="text-6xl font-black mb-4">01</div>
                    <h3 className="text-2xl font-bold tracking-[0.05em] uppercase">
                      Tags & Filters
                    </h3>
                  </div>
                  <div className="space-y-6">
                    <p className="text-lg leading-relaxed max-w-[60ch] text-foreground md:text-slate-700">
                      Users kept asking how to separate client work from personal
                      stuff. I added tags and filters, and suddenly the board went
                      from "wall of tasks" to "organised workspace."
                    </p>
                    <div className="bg-yellow-400 p-6 border-l-4 border-black">
                      <p className="text-base font-medium leading-relaxed text-foreground">
                        Turns out, tagging everything by client makes it way easier to
                        focus. Who knew? Everyone except me, probably.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Feature 2 */}
                <div className="grid grid-cols-1 md:grid-cols-[3fr_1fr] gap-16">
                  <div className="md:order-1 order-2 space-y-6">
                    <p className="text-lg leading-relaxed max-w-[60ch] text-foreground md:text-slate-700">
                      Then came AI task breakdown. I was skeptical at first because
                      everyone adds AI to everything these days. But watching someone
                      turn "build website" into "create wireframes, design header,
                      code navigation, test responsive..." and then actually doing it?
                      That's when I got it.
                    </p>
                  </div>
                  <div className="md:order-2 order-1 bg-black text-white p-8 h-fit mb-8 md:mb-0">
                    <div className="text-6xl font-black mb-4">02</div>
                    <h3 className="text-2xl font-bold tracking-[0.05em] uppercase">
                      AI Breakdown
                    </h3>
                  </div>
                </div>

                {/* Feature 3 */}
                <div>
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_3fr] gap-16 mb-16">
                    <div className="bg-black text-white p-8 h-fit mb-8 md:mb-0">
                      <div className="text-6xl font-black mb-4">03</div>
                      <h3 className="text-2xl font-bold tracking-[0.05em] uppercase">
                        Client Updates
                      </h3>
                    </div>
                    <div>
                      <p className="text-lg leading-relaxed max-w-[60ch] mb-8 text-foreground md:text-slate-700">
                        This one I built because I needed it. Tired of writing
                        emails to clients saying "here's where we're at," I built
                        a read-only shareable page. Show clients exactly what's
                        visible, what's waiting on them, and what's done.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Current State */}
            <section className="bg-black text-white p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-16 items-start">
                <div>
                  <h2 className="text-4xl md:text-5xl font-black leading-[0.9] mb-4 tracking-[-0.02em] text-white">
                    WHERE WE ARE NOW
                  </h2>
                  <p className="text-lg opacity-90 leading-relaxed max-w-[45ch]">
                    BlendLines is now in Phase 1 of its roadmap. We've got the
                    core features solid and are working on things that make it sticky.
                  </p>
                </div>

                <div className="grid gap-8">
                  <div className="flex items-start gap-6 border-b border-gray-700 pb-6">
                    <div className="flex-shrink-0 p-2 bg-gray-800 rounded-full">
                      <Terminal className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2 tracking-[0.05em] uppercase">
                        Core Works
                      </h4>
                      <p className="opacity-80 leading-relaxed">
                        The board is solid. Tags, filters, drag-and-drop—all the
                        basics are there and work well.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-6 border-b border-gray-700 pb-6">
                    <div className="flex-shrink-0 p-2 bg-gray-800 rounded-full">
                      <Rocket className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2 tracking-[0.05em] uppercase">
                        Coming Soon
                      </h4>
                      <p className="opacity-80 leading-relaxed">
                        White-label subdomains, project timelines, weekly updates
                        generator, and more. Check the features page for the full
                        roadmap.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-6">
                    <div className="flex-shrink-0 p-2 bg-gray-800 rounded-full">
                      <Coffee className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2 tracking-[0.05em] uppercase">
                        Still Learning
                      </h4>
                      <p className="opacity-80 leading-relaxed">
                        I'm still figuring this out. Every day I learn something
                        new about what users actually need versus what I think they
                        need.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* The Honest Truth */}
            <section className="bg-yellow-400 p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <div className="max-w-[60ch]">
                <BlogHeading className="uppercase text-foreground">
                  The Honest Truth
                </BlogHeading>
                <p className="text-xl font-medium leading-relaxed text-foreground">
                  I don't have this all figured out. BlendLines is far from perfect.
                  Things break. Features get requested faster than I can build them.
                  Sometimes I ship bugs that make me want to hide under my desk.
                </p>
                <p className="text-base font-medium leading-relaxed mt-6 text-foreground">
                  But here's what I do know: building this has made me better at
                  managing my own work. And seeing other freelancers and indie
                  devs find it useful? That's actually pretty cool. Even if I did
                  start it to procrastinate.
                </p>
              </div>
            </section>

            {/* Final CTA - Maximum Impact */}
            <section className="bg-red-500 text-white p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-16 items-center">
                <div>
                  <BlogHeading className="text-4xl md:text-6xl text-white">
                    WANT TO TRY IT?
                  </BlogHeading>
                  <p className="text-lg leading-relaxed mb-8 opacity-90 max-w-[55ch]">
                    BlendLines is free to use. No credit card required, no "basic
                    plan with 3 tasks" nonsense. Just a simple board that stays
                    readable as work piles up.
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
