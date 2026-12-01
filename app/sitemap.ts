import { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { absoluteUrl } from "@/lib/seo";

const staticRoutes: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
  lastModified: Date;
}> = [
  {
    path: "/",
    changeFrequency: "daily",
    priority: 1,
    lastModified: new Date("2026-12-01T00:00:00Z"),
  },
  {
    path: "/features",
    changeFrequency: "weekly",
    priority: 0.9,
    lastModified: new Date("2026-12-01T00:00:00Z"),
  },
  {
    path: "/use-cases",
    changeFrequency: "weekly",
    priority: 0.85,
    lastModified: new Date("2026-12-01T00:00:00Z"),
  },
  {
    path: "/use-cases/freelancers",
    changeFrequency: "weekly",
    priority: 0.85,
    lastModified: new Date("2026-12-01T00:00:00Z"),
  },
  {
    path: "/use-cases/teams",
    changeFrequency: "weekly",
    priority: 0.8,
    lastModified: new Date("2026-12-01T00:00:00Z"),
  },
  {
    path: "/use-cases/personal",
    changeFrequency: "weekly",
    priority: 0.8,
    lastModified: new Date("2026-12-01T00:00:00Z"),
  },
  {
    path: "/pricing",
    changeFrequency: "monthly",
    priority: 0.8,
    lastModified: new Date("2026-12-01T00:00:00Z"),
  },
  {
    path: "/blog",
    changeFrequency: "weekly",
    priority: 0.85,
    lastModified: new Date(`${BLOG_POSTS[0].dateModified || BLOG_POSTS[0].date}T00:00:00Z`),
  },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: route.lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const blogEntries: MetadataRoute.Sitemap = BLOG_POSTS.map((post, index) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: new Date(`${post.dateModified || post.date}T00:00:00Z`),
    changeFrequency: "monthly",
    priority: index === 0 ? 0.85 : 0.75,
  }));

  return [...staticEntries, ...blogEntries];
}
