import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HeroHeading, BlogHeading } from "@/components/ui/hero-heading";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";
import { BLOG_CATEGORIES, BLOG_POSTS } from "@/lib/blog-posts";
import { BlogSchema } from "@/components/seo/blog-schema";
import { BreadcrumbSchema } from "@/components/seo/breadcrumb-schema";
import { BlogListClient } from "@/components/blog/BlogListClient";

export const metadata: Metadata = createPageMetadata({
  title: "Blog - Honest Productivity Tips & Freelancer Task Guides",
  description:
    "No-BS stories and practical guides on freelancer task management, Kanban workflows, client updates, and indie SaaS building from otterolie.",
  path: "/blog",
  ogEyebrow: "Blog",
  keywords: [
    "productivity tips",
    "task management guide",
    "freelancer productivity",
    "kanban board blog",
    "indie developer journal",
    "client management tips",
  ],
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function BlogPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background font-sans text-foreground">
      <BlogSchema
        name="BlendLines Blog"
        description="Honest takes on managing tasks, freelancer productivity, and indie development from otterolie."
        url={absoluteUrl("/blog")}
        feedUrl={absoluteUrl("/rss")}
        posts={BLOG_POSTS}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", item: absoluteUrl("/") },
          { name: "Blog", item: absoluteUrl("/blog") },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="py-8 sm:py-12 md:py-16 lg:py-20">
          {/* Typographic Hero */}
          <header className="mb-14 text-center sm:mb-20 lg:mb-24 lg:text-left">
            <HeroHeading
              firstLine="HONEST TAKES ON"
              secondLine="MANAGING TASKS"
              size="large"
              className="mb-6 leading-[0.88] tracking-[-0.02em] sm:mb-8"
            />

            <div className="mx-auto max-w-2xl lg:mx-0 lg:ml-auto lg:max-w-lg">
              <p className="mb-4 text-base font-semibold leading-relaxed text-foreground sm:mb-5 sm:text-lg lg:text-xl">
                No BS advice from a chill Aussie developer
              </p>

              <p className="mx-auto max-w-[55ch] text-sm leading-relaxed text-muted-foreground sm:text-base lg:mx-0">
                I&apos;ve made all the mistakes so you don&apos;t have to.
                Featuring spectacular UX blunders, hard-won freelance lessons,
                questionable life choices, and the occasional shipped feature.
              </p>
            </div>
          </header>

          {/* Interactive Category Filters + Post List */}
          <BlogListClient posts={BLOG_POSTS} categories={BLOG_CATEGORIES} />

          {/* Final CTA */}
          <section className="rounded-2xl bg-[var(--brand)] p-6 text-[var(--brand-foreground)] sm:p-10 lg:p-14">
            <div className="mx-auto max-w-4xl">
              <div className="grid grid-cols-1 items-center gap-8 text-center lg:grid-cols-[2fr_1fr] lg:gap-12 lg:text-left">
                <div>
                  <BlogHeading className="mb-4 text-[var(--brand-foreground)] sm:mb-6">
                    GOT QUESTIONS?
                  </BlogHeading>
                  <p className="mx-auto mb-4 max-w-[55ch] text-base leading-relaxed opacity-90 sm:text-lg lg:mx-0">
                    Found a bug? Got a feature request? Want to tell me I hid
                    another button? Hit me up on X.
                  </p>
                  <p className="mx-auto max-w-[50ch] text-sm leading-relaxed opacity-85 sm:text-base lg:mx-0">
                    Follow{" "}
                    <a
                      href="https://x.com/otterolie"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold underline decoration-2 underline-offset-4 hover:opacity-80">
                      @otterolie
                    </a>{" "}
                    for honest indie dev takes and questionable life decisions.
                  </p>
                </div>

                <div className="flex justify-center lg:justify-end">
                  <Button
                    asChild
                    size="lg"
                    className="h-12 bg-background px-8 text-sm font-black uppercase tracking-[0.05em] text-foreground hover:bg-background/90 sm:text-base">
                    <Link href="/">Try BlendLines Free</Link>
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
