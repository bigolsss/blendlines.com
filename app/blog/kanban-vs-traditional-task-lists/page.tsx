import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HeroHeading, BlogHeading } from "@/components/ui/hero-heading";
import { ArrowLeft, Calendar, Clock, User, Zap } from "lucide-react";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";
import { BlogPostingSchema } from "@/components/seo/blog-posting-schema";
import { BreadcrumbSchema } from "@/components/seo/breadcrumb-schema";

export const metadata: Metadata = createPageMetadata({
  title: "97 Tabs and One Big Mess: Why I Finally Gave Up on To-Do Lists",
  description: "I've tried every productivity system. Here's why lists failed me and how a simple Kanban board actually kept me sane during a 12-hour coding binge.",
  path: "/blog/kanban-vs-traditional-task-lists",
  type: "article",
  keywords: [
    "kanban vs todo lists",
    "freelancer productivity",
    "WIP limits",
    "indie developer workflow",
  ],
  article: {
    author: "Ollie Micek",
    publishedTime: "2024-08-10T00:00:00Z",
    section: "Productivity Experiments",
    tags: ["kanban", "productivity", "self-deprecating"],
  },
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function KanbanVsTraditionalLists() {
  return (
    <div className="min-h-screen bg-background font-sans overflow-x-hidden">
      <BlogPostingSchema
        headline="97 Tabs and One Big Mess: Why I Finally Gave Up on To-Do Lists"
        description="I've tried every productivity system. Here's why lists failed me and how a simple Kanban board actually kept me sane during a 12-hour coding binge."
        datePublished="2024-08-10T00:00:00Z"
        author="Ollie Micek"
        articleSection="Productivity Experiments"
        keywords={["kanban vs todo lists", "freelancer productivity", "WIP limits", "indie developer workflow"]}
        url={absoluteUrl("/blog/kanban-vs-traditional-task-lists")}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", item: absoluteUrl("/") },
          { name: "Blog", item: absoluteUrl("/blog") },
          { name: "97 Tabs and One Big Mess", item: absoluteUrl("/blog/kanban-vs-traditional-task-lists") },
        ]}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <article className="py-8 sm:py-12 md:py-16 lg:py-20">
          <nav className="mb-16">
            <Link
              href="/blog"
              className="inline-flex items-center text-foreground hover:text-red-500 transition-colors duration-200 text-sm font-medium tracking-[0.05em] uppercase focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">
              <ArrowLeft className="w-4 h-4 mr-4" />
              Back to Blog
            </Link>
          </nav>

          <header className="mb-32">
            <div className="mb-16">
              <span className="inline-block bg-red-500 text-white px-6 py-3 text-sm font-bold tracking-[0.1em] uppercase">
                Productivity Reality
              </span>
            </div>

            <HeroHeading
              firstLine="97 TABS AND"
              secondLine="ONE BIG MESS"
              size="large"
              className="leading-[0.85] mb-8 tracking-[-0.02em]"
            />

            <div className="ml-auto max-w-lg">
              <p className="text-lg md:text-xl font-medium leading-relaxed mb-6">
                (Why I Finally Gave Up on Traditional To-Do Lists)
              </p>
              <p className="text-base leading-relaxed text-gray-700 mb-8 max-w-[50ch]">
                G'day! I'm Ollie. I am the kind of person who has 97 tabs open
                across three different browsers while eating leftover takeaway
                for breakfast. Here's why lists failed me.
              </p>
            </div>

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
                <span>6 min read</span>
              </div>
            </div>
          </header>

          <div className="space-y-32">
            <section className="bg-red-500 text-white p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <p className="text-xl md:text-2xl font-medium leading-relaxed max-w-[50ch]">
                I spent years searching for the perfect task management
                system, mostly because I’m terrible at remembering things.
                Distractions break my concentration in seconds, and I really
                should look into why.
              </p>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-16 items-start">
              <div>
                <BlogHeading className="text-foreground md:text-slate-900">
                  THE SPECTACULAR JOURNEY
                </BlogHeading>
              </div>
              <div className="space-y-8">
                <p className="text-lg leading-relaxed max-w-[60ch] text-foreground md:text-slate-700">
                  Picture a chill but slightly unhinged Australian developer,
                  sitting in a messy home office, surrounded by half-empty
                  filter coffee cups. This is where I tested every task
                  management method known to civilization.
                </p>
                <div className="bg-gray-100 p-8 border-l-8 border-black">
                  <p className="text-base leading-relaxed max-w-[55ch] mb-6 text-foreground md:text-slate-700">
                    Traditional lists win when you’re just starting out or
                    jotting down a quick shopping list. But for multiple
                    projects? They're a disaster. Everything looks equally
                    urgent, and the list just gets longer until you're too
                    intimidated to even open it.
                  </p>
                </div>
              </div>
            </section>

            <section className="bg-black text-white p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-16 items-start">
                <div>
                  <h2 className="text-4xl md:text-5xl font-black leading-[0.9] mb-4 tracking-[-0.02em] text-white">
                    WHY KANBAN WORKS
                  </h2>
                </div>
                <div className="space-y-8">
                  <p className="text-lg opacity-90 leading-relaxed max-w-[45ch]">
                    Kanban matches how my chaotic brain actually works. It's
                    not a scroll of doom; it's a visual workflow.
                  </p>
                  <div className="grid gap-8">
                    <div className="flex items-start gap-6 border-b border-gray-700 pb-6">
                      <div className="flex-shrink-0 p-2 bg-gray-800 rounded-full">
                        <Zap className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold mb-2 uppercase">WIP Limits</h4>
                        <p className="opacity-80 leading-relaxed">
                          The "Doing" column taught me I can only work on 2-3
                          things at once. Multitasking is a lie.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-yellow-400 p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <div className="max-w-[60ch]">
                <BlogHeading className="uppercase text-foreground">
                  THE REALITY CHECK
                </BlogHeading>
                <p className="text-xl font-medium leading-relaxed text-foreground">
                  The system matters way less than actually using it. I've
                  seen people crush it with a simple notepad and others
                  fail with the most expensive tools.
                </p>
                <p className="text-base font-medium leading-relaxed mt-6 text-foreground">
                  I built BlendLines because I wanted a tool that actually matched the
                  way I work—messy, personal, and sometimes properly fucked.
                </p>
              </div>
            </section>

            <section className="bg-red-500 text-white p-8 sm:p-16 -mx-4 sm:-mx-8 md:mx-0 w-screen md:w-auto relative left-1/2 md:left-0 right-1/2 md:right-0 -translate-x-1/2 md:translate-x-0">
              <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-16 items-center">
                <div>
                  <BlogHeading className="text-4xl md:text-6xl text-white">
                    READY TO TRY KANBAN?
                  </BlogHeading>
                  <p className="text-lg leading-relaxed mb-8 opacity-90 max-w-[55ch]">
                    If you're feeling overwhelmed, maybe give Kanban a try.
                    Start simple. Don't overcomplicate it. I built it for us.
                  </p>
                </div>
                <div className="flex justify-start md:justify-end">
                  <Button
                    asChild
                    className="bg-white text-foreground hover:bg-gray-100 text-xl px-12 py-8 font-black tracking-[0.05em] uppercase transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-red-500 rounded-none border-b-8 border-black">
                    <Link href="/">Give BlendLines a Crack</Link>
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
