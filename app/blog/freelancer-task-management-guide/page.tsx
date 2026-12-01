import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HeroHeading, BlogHeading } from "@/components/ui/hero-heading";
import { ArrowLeft, Calendar, Clock, User, Skull, RefreshCcw, Ghost, Timer, ClipboardList, Hourglass, Zap, CheckSquare, Eye, Tag, Brain } from "lucide-react";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";
import { BlogPostingSchema } from "@/components/seo/blog-posting-schema";
import { BreadcrumbSchema } from "@/components/seo/breadcrumb-schema";

export const metadata: Metadata = createPageMetadata({
  title: "The Tracing Paper Era: Task Management For People Who Are Bad At It",
  description: "I used to be an architect. Here's how a lost roll of tracing paper and a 3 AM panic led me to build a better way to manage tasks.",
  path: "/blog/freelancer-task-management-guide",
  type: "article",
  keywords: [
    "freelancer task management",
    "architecture to programming",
    "indie developer productivity",
    "freelance workflow",
  ],
  article: {
    author: "Ollie Micek",
    publishedTime: "2024-08-10T00:00:00Z",
    section: "Freelancing Reality Check",
    tags: ["freelancing", "indie dev", "aussie perspective"],
  },
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function FreelancerTaskManagementGuide() {
  return (
    <div className="min-h-screen bg-background font-sans overflow-x-hidden">
      <BlogPostingSchema
        headline="The Tracing Paper Era: Task Management For People Who Are Bad At It"
        description="I used to be an architect. Here's how a lost roll of tracing paper and a 3 AM panic led me to build a better way to manage tasks."
        datePublished="2024-08-10T00:00:00Z"
        author="Ollie Micek"
        articleSection="Freelancing Reality Check"
        keywords={["freelancer task management", "architecture to programming", "indie developer productivity", "freelance workflow"]}
        url={absoluteUrl("/blog/freelancer-task-management-guide")}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", item: absoluteUrl("/") },
          { name: "Blog", item: absoluteUrl("/blog") },
          { name: "The Tracing Paper Era", item: absoluteUrl("/blog/freelancer-task-management-guide") },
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
                Freelancing Reality Check
              </span>
            </div>

            {/* MASSIVE Main Headline - True Swiss Scale */}
            <HeroHeading
              firstLine="TASK MANAGEMENT"
              secondLine="FOR FREELANCERS"
              size="large"
              className="leading-[0.85] mb-8 tracking-[-0.02em]"
            />

            {/* Asymmetrical Subtitle Placement */}
            <div className="ml-auto max-w-lg">
              <p className="text-lg md:text-xl font-medium leading-relaxed mb-6">
                (From a Chill Guy Who is Still Figuring It Out)
              </p>

              <p className="text-base leading-relaxed text-gray-700 mb-8 max-w-[50ch]">
                G'day! I'm Ollie from Tasmania, and I have stuffed up my fair
                share of freelance projects to know what NOT to do. Here's my
                brutally honest take on managing tasks without completely losing
                your mind.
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
                <time dateTime="2024-08-10">August 10, 2024</time>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4" />
                <span>8 min read</span>
              </div>
            </div>
          </header>

          {/* Article Content - 8px Grid Aligned */}
          <div className="space-y-32">
            {/* Impact Opening - Swiss Red Block */}
            <section className="bg-red-500 text-white p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <p className="text-xl md:text-2xl font-medium leading-relaxed max-w-[50ch]">
                Right, so I am writing this while eating the porridge my
                girlfriend made for me (because left to my own devices I'd just
                have coffee for breakfast) and some precut fruit an Airbnb guest
                left in my apartment. Also procrastinating on three different
                client projects and questioning every life choice that led me to
                become a freelance developer.
              </p>
            </section>

            {/* Asymmetrical Two-Column Layout */}
            <section className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-16 items-start">
              <div>
                <BlogHeading className="text-foreground md:text-slate-900">
                  ABOUT ME
                </BlogHeading>
              </div>
              <div className="space-y-8">
                <p className="text-lg leading-relaxed max-w-[60ch] text-foreground md:text-slate-700">
                  But here's the thing... actually wait, let me back up. I've
                  been freelancing for a few years now, and I've learnt some
                  stuff the hard way. Like, REALLY hard way. We're talking
                  missed deadlines, angry clients, and that special kind of 3am
                  panic when you realise you've double-booked yourself.
                </p>

                <div className="bg-gray-100 p-8 border-l-8 border-black">
                  <p className="text-base leading-relaxed max-w-[55ch] mb-6 text-foreground md:text-slate-700">
                    I used to be an architect. You know, the kind that designs
                    actual buildings that have to stand up along with complex
                    BIM models. Had a proper career (well I thought), wore a
                    black t-shirt and pants, the whole deal. Back then, my
                    entire task management system was a list written on a
                    tracing paper roll. Seriously, it was just one piece of
                    tracing paper with todos scribbled on it from the client
                    meeting. This worked brilliantly until you lose it, then you
                    were properly fucked. Lost mine many times before major
                    deadlines which left me just guessing and working from
                    memory. Which is not great when you have 20 different things
                    on your mind from various projects plus personal life.
                  </p>

                  <p className="text-base leading-relaxed max-w-[55ch] text-foreground md:text-slate-700">
                    But a few years back, I decided to take a sabbatical and
                    rediscover my love for photography which then turned into
                    programming (somehow - not sure what wrong/right decision I
                    made). What started as "maybe I'll learn some coding during
                    my break" turned into "holy shit, I can actually do this +
                    it will let me work and live remotely " and eventually
                    "right, I'm a freelance developer to some extent now, I
                    guess."
                  </p>

                  <p className="text-base leading-relaxed max-w-[55ch] text-foreground md:text-slate-700">
                    Plot twist: turns out the organisational skills from
                    architecture don't automatically transfer to managing
                    chaotic freelance projects. Who would have thought?
                  </p>
                </div>
              </div>
            </section>

            {/* Value Proposition - Bold Statement */}
            <section className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-16 items-center">
              <div>
                <BlogHeading className="text-foreground md:text-slate-900">
                  WHY I BUILT <span className="text-red-500">BLENDLINES</span>{" "}
                  IN A WEEK plus many sleepless nights as I started to see the
                  cracks form once it started to scale.
                </BlogHeading>

                <div className="space-y-6">
                  <p className="text-lg leading-relaxed max-w-[55ch] text-foreground md:text-slate-700">
                    Look, TBH I am not some productivity guru, tutorial or
                    template guy with a perfectly organised life. I'm just a
                    chill Aussie guy who moved overseas and accidentally
                    switched careers, building simple apps and websites,
                    drinking too much filter coffee, and has finally figured out
                    how to not completely balls up my task management. Most of
                    the time. Well, sometimes.
                  </p>

                  <p className="text-lg leading-relaxed max-w-[55ch]">
                    I built{" "}
                    <Link
                      href="/"
                      className="underline decoration-4 underline-offset-4 font-bold hover:decoration-red-500 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">
                      BlendLines
                    </Link>{" "}
                    because I was sick of every other task app being either too
                    simple or too complicated. Sometimes you just want something
                    that works. Also TBH I needed a project to procrastinate
                    with while avoiding actual client work or the work on my
                    other 5 other uncomplete pre funding startups.
                  </p>
                </div>
              </div>

              <div className="bg-black text-white p-8 sm:p-12 overflow-hidden">
                <h3 className="text-2xl font-bold mb-6 tracking-[0.05em] uppercase">
                  The Problem
                </h3>
                <ul className="space-y-4 text-sm leading-relaxed">
                  <li>→ Too many features you will never use</li>
                  <li>→ Does not fit how you actually work</li>
                  <li>→ Takes longer to organize than to do</li>
                  <li>→ Built for enterprise, not freelancers</li>
                </ul>
              </div>
            </section>

            {/* Freelancer Disasters - Full-Width Impact */}
            <section className="bg-red-500 text-white p-16 -mx-8 md:mx-0">
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-16 items-start">
                <div>
                  <BlogHeading className="uppercase">
                    Classic Disasters
                  </BlogHeading>
                  <p className="text-lg mt-4 opacity-90">
                    (That I've Definitely Never Done...)
                  </p>
                </div>

                <div className="grid gap-8">
                  <div className="flex items-start gap-6 border-b border-red-400 pb-6">
                    <div className="flex-shrink-0 p-2 bg-red-600 rounded-full">
                      <Skull className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2">
                        Double-booking yourself
                      </h4>
                      <p className="opacity-90 leading-relaxed">
                        "Sure, I can have both projects done by Friday!" *dies
                        internally*
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-6 border-b border-red-400 pb-6">
                    <div className="flex-shrink-0 p-2 bg-red-600 rounded-full">
                      <RefreshCcw className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2">Scope creep</h4>
                      <p className="opacity-90 leading-relaxed">
                        "Just a small tweak" becomes rebuilding the entire thing
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-6 border-b border-red-400 pb-6">
                    <div className="flex-shrink-0 p-2 bg-red-600 rounded-full">
                      <Ghost className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2">
                        The disappearing client
                      </h4>
                      <p className="opacity-90 leading-relaxed">
                        Ghosts you for weeks, then expects work yesterday
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-6">
                    <div className="flex-shrink-0 p-2 bg-red-600 rounded-full">
                      <Timer className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2">
                        Underestimating everything
                      </h4>
                      <p className="opacity-90 leading-relaxed">
                        "This'll take 2 hours max"—8 hours later...
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Task Management System - Mathematical Layout */}
            <section>
              <header className="mb-24">
                <BlogHeading className="text-foreground md:text-slate-900">
                  SO ANYWAY, HERE'S WHAT SORT OF WORKS FOR ME
                </BlogHeading>
                <p className="text-lg text-muted-foreground max-w-[50ch]">
                  (of course when I remember to do it)
                </p>
              </header>

              <div className="space-y-24">
                {/* Method 1 - Offset Layout */}
                <div className="grid grid-cols-1 md:grid-cols-[1fr_3fr] gap-16">
                  <div className="bg-black text-white p-8 h-fit mb-8 md:mb-0">
                    <div className="text-6xl font-black mb-4">01</div>
                    <h3 className="text-2xl font-bold tracking-[0.05em] uppercase">
                      Brain Dump
                    </h3>
                  </div>
                  <div className="space-y-6">
                    <p className="text-lg leading-relaxed max-w-[60ch] text-foreground md:text-slate-700">
                      Every Monday morning... actually that’s a lie. Sometimes
                      Monday, sometimes Tuesday or Sunday night. I dump
                      everything in my head onto{" "}
                      <a
                        href="https://blendlines.com"
                        target="_blank"
                        rel="noopener noreferrer">
                        Blendlines
                      </a>
                      . And I mean EVERYTHING. Client work, personal projects,
                      that weird bug I noticed but haven't fixed, remembering to
                      actually invoice people (seriously important, that one).
                    </p>
                    <div className="bg-gray-100 p-6 border-l-4 border-red-500">
                      <p className="text-base leading-relaxed max-w-[55ch] font-medium text-foreground md:text-slate-700">
                        The key is... wait no, here is the thing though: don't
                        organise while you're dumping. Just get it all out into
                        the first column. Your brain is not a reliable storage
                        system, especially when you're running on coffee and
                        serious case of imposter syndrome. Mine certainly isn't.
                        Yesterday I forgot I had planned dinner with my
                        girlfriend, I went hungry and we live to fight another
                        day.
                      </p>
                    </div>

                    <div className="bg-black text-white p-6 border-l-4 border-red-500">
                      <p className="text-base leading-relaxed max-w-[55ch] font-medium">
                        Here's where it gets clever though - I added AI
                        functionality that takes those messy brain dumps and
                        breaks them into actual subtasks. You know when you
                        write something like 'finish the website redesign' and
                        then stare at it for three days because it's too bloody
                        big? The AI breaks it down into 'review current design',
                        'create wireframes', 'code header component', etc. Turns
                        overwhelming dumps into workable chunks.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Method 2 - Reverse Layout */}
                <div className="grid grid-cols-1 md:grid-cols-[3fr_1fr] gap-16">
                  <div className="md:order-1 order-2 space-y-6">
                    <p className="text-lg leading-relaxed max-w-[60ch] text-foreground md:text-slate-700">
                      This is where BlendLines really shines (yeah, shameless
                      plug, but it's MY blog post). I tag everything by client
                      or project type. So I've got tags for "Client A", "Client
                      B", "Personal Stuff", and "Things That'll Probably Never
                      Happen But I Like to Pretend They Will".
                    </p>
                    <div className="bg-gray-100 p-6 border-l-4 border-red-500">
                      <p className="text-base leading-relaxed max-w-[55ch] font-medium text-foreground md:text-slate-700">
                        What actually works about this is I can filter by client
                        when I'm in "Client A mode" and not get distracted by
                        all the other chaos. It's like noise-cancelling
                        headphones for your todo list. Except when I forget to
                        use the filters and wonder why I'm working on the wrong
                        thing. Which happened literally this morning.
                      </p>
                    </div>
                  </div>
                  <div className="md:order-2 order-1 bg-black text-white p-8 h-fit mb-8 md:mb-0">
                    <div className="text-6xl font-black mb-4">02</div>
                    <h3 className="text-2xl font-bold tracking-[0.05em] uppercase">
                      Tag Everything
                    </h3>
                  </div>
                </div>

                {/* Method 3 - Grid System Showcase */}
                <div>
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_3fr] gap-16 mb-16">
                    <div className="bg-black text-white p-8 h-fit mb-8 md:mb-0">
                      <div className="text-6xl font-black mb-4">03</div>
                      <h3 className="text-2xl font-bold tracking-[0.05em] uppercase">
                        Reality Check Columns
                      </h3>
                    </div>
                    <div>
                      <p className="text-lg leading-relaxed max-w-[60ch] mb-8 text-foreground md:text-slate-700">
                        My kanban columns aren't the usual "To Do, Doing, Done"
                        nonsense. Mine are more honest:
                      </p>
                    </div>
                  </div>

                  {/* Kanban Column Grid - Bold Swiss Layout */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-gray-100 border-4 border-black p-8">
                      <div className="mb-4 flex justify-center">
                        <ClipboardList className="w-10 h-10 text-foreground" />
                      </div>
                      <h4 className="text-xl font-black mb-3 tracking-[0.05em] uppercase">
                        Tasks
                      </h4>
                      <p className="text-sm leading-relaxed text-foreground md:text-slate-700">
                        Things I actually need to do (eventually)
                      </p>
                    </div>

                    <div className="bg-yellow-400 border-4 border-black p-8">
                      <div className="mb-4 flex justify-center">
                        <Hourglass className="w-10 h-10 text-foreground" />
                      </div>
                      <h4 className="text-xl font-black mb-3 tracking-[0.05em] uppercase">
                        Waiting
                      </h4>
                      <p className="text-sm leading-relaxed">
                        Blocked on someone else (usually clients)
                      </p>
                    </div>

                    <div className="bg-red-500 text-white border-4 border-black p-8">
                      <div className="mb-4 flex justify-center">
                        <Zap className="w-10 h-10 text-white" />
                      </div>
                      <h4 className="text-xl font-black mb-3 tracking-[0.05em] uppercase">
                        Doing
                      </h4>
                      <p className="text-sm leading-relaxed">
                        What I'm actively working on (max 3 things. sometimes
                        5... fine, 8)
                      </p>
                    </div>

                    <div className="bg-black text-white p-8">
                      <div className="mb-4 flex justify-center">
                        <CheckSquare className="w-10 h-10 text-white" />
                      </div>
                      <h4 className="text-xl font-black mb-3 tracking-[0.05em] uppercase">
                        Done
                      </h4>
                      <p className="text-sm leading-relaxed">
                        Completed tasks that make me feel less like a fraud
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Client Management - Dramatic Typography */}
            <section>
              <BlogHeading className="text-5xl md:text-7xl mb-16 max-w-[15ch] text-foreground md:text-slate-900">
                CLIENT MANAGEMENT TRUTHS
              </BlogHeading>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
                <div>
                  <h3 className="text-3xl font-black mb-8 tracking-[-0.01em] text-foreground md:text-slate-900">
                    SET BOUNDARIES
                  </h3>
                  <div className="space-y-6">
                    <p className="text-lg leading-relaxed max-w-[55ch] text-foreground md:text-slate-700">
                      I used to be a people pleaser. Client wants a rush job?
                      Sure! Last-minute scope change? No worries! Weekend work?
                      Why not! This led to burnout, resentment, and clients who
                      expected miracles as standard. And when a client says “it
                      is easy,” “you wll get great exposure,” or “you will learn
                      something,” it usually means they are getting the real
                      benefit, not you.
                    </p>
                    <div className="bg-gray-100 p-6 border-l-4 border-red-500">
                      <p className="text-base font-medium leading-relaxed max-w-[50ch] text-foreground md:text-slate-700">
                        Now I am upfront about timelines, scope, and
                        communication. Turns out, acting professional makes
                        people treat you also professionally. Who knew? Still
                        cave sometimes though. Last week I said yes to a "quick
                        fix" that took two days, but you do live and learn.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-3xl font-black mb-8 tracking-[-0.01em] text-foreground md:text-slate-900">
                    MANAGE UP
                  </h3>
                  <div className="space-y-6">
                    <p className="text-lg leading-relaxed max-w-[55ch] text-foreground md:text-slate-700">
                      Sometimes you need to train your clients. I know that
                      sounds a little bit cheeky, but hear me out. If a client
                      always sends urgent requests at 7pm on Friday, you need to
                      realisitcally manage their expectations.
                    </p>
                    <div className="bg-gray-100 p-6 border-l-4 border-red-500">
                      <p className="text-base font-medium leading-relaxed max-w-[50ch] text-foreground md:text-slate-700">
                        I've started sending weekly status updates, even when
                        nothing dramatic has happened. It keeps clients in the
                        loop and stops those panicked calls. Well, reduces them.
                        Okay, they still do happen but less often.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Tools Section - Black Block Treatment */}
            <section className="bg-black text-white p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-16 items-start">
                <div>
                  <h2 className="text-4xl md:text-5xl font-black leading-[0.9] mb-4 tracking-[-0.02em] text-white">
                    WHY BLENDLINES WORKS
                  </h2>
                  <p className="text-lg opacity-90 leading-relaxed max-w-[45ch]">
                    Obviously I'm biased (I built the damn thing), but here's
                    why I think it works for freelancers specifically:
                  </p>
                </div>

                <div className="grid gap-8">
                  <div className="flex items-start gap-6 border-b border-gray-700 pb-6">
                    <div className="flex-shrink-0 p-2 bg-gray-800 rounded-full">
                      <Eye className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2 tracking-[0.05em] uppercase">
                        Visual Workflow
                      </h4>
                      <p className="opacity-80 leading-relaxed">
                        You can see everything at a glance
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-6 border-b border-gray-700 pb-6">
                    <div className="flex-shrink-0 p-2 bg-gray-800 rounded-full">
                      <Tag className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2 tracking-[0.05em] uppercase">
                        Separation between client and personal tasks
                      </h4>
                      <p className="opacity-80 leading-relaxed">
                        Tag and filter by client easily
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-6">
                    <div className="flex-shrink-0 p-2 bg-gray-800 rounded-full">
                      <Brain className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2 tracking-[0.05em] uppercase">
                        Simple But Not Stupid
                      </h4>
                      <p className="opacity-80 leading-relaxed">
                        Powerful enough to handle complexity, simple enough to
                        actually use. Unlike my old method of using a ripped off
                        corner of tracing paper.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Reality Check - Yellow Swiss Block */}
            <section className="bg-yellow-400 p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <div className="max-w-[60ch]">
                <BlogHeading className="uppercase text-foreground">
                  Reality Check
                </BlogHeading>
                <p className="text-xl font-medium leading-relaxed text-foreground">
                  Look, I am not going to pretend I have it all figured out.
                  This system never fails. Except when it does, which is often.
                  I'm still learning, still making mistakes, and still
                  occasionally eating cereal for dinner while coding till past
                  midnight.
                </p>
                <p className="text-base font-medium leading-relaxed mt-6 text-foreground">
                  Last week I had this perfect system running, felt like a
                  proper professional. This week I forgot I had a client call
                  and was at the market looking to buy a new plant. But having a
                  decent task management system has made the chaos a bit more
                  manageable. The bar was pretty low though, considering I used
                  to use a roll of tracing paper.
                </p>
              </div>
            </section>
            {/* Contact Section - Simple and Direct */}
            <section className="bg-gray-100 p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <div className="max-w-[60ch]">
                <BlogHeading className="uppercase text-foreground">
                  Found one of the 10 hidden Bugs, found a vulnerability? or got
                  a feature request?
                </BlogHeading>
                <p className="text-xl font-medium leading-relaxed text-foreground mb-6">
                  Look, I don't have some fancy bug tracking system (yet). I'm
                  just one chill guy building this thing between client work,
                  run daily and remember to eat healthy.
                </p>
                <p className="text-base font-medium leading-relaxed text-foreground">
                  If you find something broken or have a feature request, hit me
                  up on X at{" "}
                  <a
                    href="https://x.com/bigols"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-2 underline-offset-2 font-bold hover:text-red-500 transition-colors duration-200">
                    @bigols
                  </a>
                  . I will probably build a proper feedback tool eventually (or
                  more likely, subscribe to one when this thing takes off), but
                  for now, Twitter DMs work just fine.
                </p>
                <p className="text-sm font-medium leading-relaxed mt-4 text-muted-foreground">
                  Fair warning: I might turn your bug report into another side
                  venture. It's a sickness, really.
                </p>
              </div>
            </section>

            {/* Final CTA - Maximum Impact */}
            <section className="bg-red-500 text-white p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-16 items-center">
                <div>
                  <BlogHeading className="text-4xl md:text-6xl text-white">
                    READY TO GET ORGANISED?
                  </BlogHeading>
                  <p className="text-lg leading-relaxed mb-8 opacity-90 max-w-[55ch]">
                    I built BlendLines specifically for freelancers and indie
                    developers who need something that just works. No fancy
                    features you wll never use, just a solid task management
                    that fits how you actually work. Or how you pretend to work.
                    Or how you work when you remember to work you chose your
                    style.
                  </p>
                </div>

                <div className="flex justify-start md:justify-end">
                  <Button className="bg-white text-foreground hover:bg-gray-100 text-xl px-12 py-6 font-black tracking-[0.05em] uppercase transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-red-500 rounded-none border border-gray-700 pb-6">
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
