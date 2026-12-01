import { absoluteUrl, buildOgImageUrl, siteConfig } from "@/lib/seo";

interface BlogPostingSchemaProps {
  headline: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  author: string;
  articleSection: string;
  keywords?: string[];
  url: string;
  image?: string;
}

export function BlogPostingSchema({
  headline,
  description,
  datePublished,
  dateModified,
  author,
  articleSection,
  keywords,
  url,
  image,
}: BlogPostingSchemaProps) {
  const resolvedImage =
    image ||
    buildOgImageUrl({
      title: headline,
      eyebrow: articleSection,
      subtitle: description,
    });
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline,
    description,
    image: absoluteUrl(resolvedImage),
    datePublished,
    dateModified: dateModified || datePublished,
    inLanguage: "en-US",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    author: {
      "@type": "Person",
      name: author,
      url: "https://x.com/otterolie",
    },
    publisher: {
      "@type": "Organization",
      "@id": `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/logo.png"),
      },
    },
    articleSection,
    ...(keywords && keywords.length > 0 && { keywords: keywords.join(", ") }),
    url,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
