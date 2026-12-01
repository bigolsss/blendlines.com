import { absoluteUrl, siteConfig } from "@/lib/seo";
import type { BlogPostMeta } from "@/lib/blog-posts";

interface BlogSchemaProps {
  name: string;
  description: string;
  url: string;
  feedUrl?: string;
  posts?: BlogPostMeta[];
}

export function BlogSchema({
  name,
  description,
  url,
  feedUrl,
  posts = [],
}: BlogSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name,
    description,
    url,
    inLanguage: "en-US",
    publisher: {
      "@type": "Organization",
      "@id": `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/logo.png"),
      },
    },
    ...(feedUrl && {
      sameAs: [feedUrl],
    }),
    ...(posts.length > 0 && {
      blogPost: posts.map((post) => ({
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        datePublished: `${post.date}T00:00:00Z`,
        url: absoluteUrl(`/blog/${post.slug}`),
        author: {
          "@type": "Person",
          name: post.author,
        },
      })),
    }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
