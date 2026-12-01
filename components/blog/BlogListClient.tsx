"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, Clock, User } from "lucide-react";
import { BlogHeading } from "@/components/ui/hero-heading";
import type { BlogPostMeta } from "@/lib/blog-posts";

interface BlogListClientProps {
  posts: BlogPostMeta[];
  categories: readonly string[];
}

export function BlogListClient({ posts, categories }: BlogListClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const filteredPosts =
    selectedCategory === "All"
      ? posts
      : posts.filter((post) => post.category === selectedCategory);

  return (
    <>
      {/* Interactive Categories */}
      <section className="mb-14 sm:mb-20">
        <BlogHeading className="mb-6 text-center text-foreground sm:mb-10 sm:text-left">
          CATEGORIES
        </BlogHeading>
        <div
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3"
          role="tablist"
          aria-label="Filter blog posts by category">
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[44px] rounded-lg border-2 p-3 text-center transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 sm:p-4 ${
                  isActive
                    ? "border-foreground bg-[var(--brand)] text-[var(--brand-foreground)]"
                    : "border-border bg-card text-foreground hover:border-[var(--brand)] hover:text-[var(--brand)]"
                }`}>
                <span className="break-words text-xs font-bold uppercase tracking-[0.05em]">
                  {category}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Blog Posts */}
      <section className="mb-16 sm:mb-24">
        <BlogHeading className="mb-8 text-center text-foreground sm:mb-12 sm:text-left">
          {selectedCategory === "All" ? "LATEST POSTS" : selectedCategory.toUpperCase()}
        </BlogHeading>
        <div className="space-y-12 sm:space-y-16">
          {filteredPosts.map((post, index) => (
            <article key={post.slug} className="group">
              <div className="grid grid-cols-1 items-start gap-6 sm:gap-10 lg:grid-cols-[1fr_2fr] lg:gap-14">
                {/* Category Tag and Meta */}
                <div className="order-1">
                  <div className="mb-4">
                    <span className="inline-block rounded-sm bg-[var(--brand)] px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] text-[var(--brand-foreground)]">
                      {post.category}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-medium uppercase tracking-[0.05em] text-muted-foreground sm:gap-4">
                    <div className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5" />
                      <span>{post.author}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      <time dateTime={post.date}>
                        {new Date(`${post.date}T00:00:00Z`).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            timeZone: "UTC",
                          }
                        )}
                      </time>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{post.readTime}</span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="order-2">
                  <h3 className="mb-4 text-xl font-black leading-[1.05] tracking-[-0.015em] text-foreground transition-colors duration-200 hover:text-[var(--brand)] sm:text-2xl lg:text-3xl">
                    <Link href={`/blog/${post.slug}`} className="block">
                      {post.title}
                    </Link>
                  </h3>

                  <p className="mb-5 max-w-[60ch] text-sm leading-relaxed text-muted-foreground sm:text-base lg:text-lg">
                    {post.description}
                  </p>

                  <div className="mb-5 flex flex-wrap gap-2">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-border bg-secondary px-2.5 py-1 text-xs font-medium uppercase tracking-[0.05em] text-secondary-foreground">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex min-h-[36px] items-center text-sm font-semibold uppercase tracking-[0.05em] text-foreground transition-colors duration-200 hover:text-[var(--brand)]">
                    Read Full Post →
                  </Link>
                </div>
              </div>

              {index < filteredPosts.length - 1 && (
                <div className="mt-12 border-t border-border sm:mt-16" />
              )}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
