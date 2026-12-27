import type { Metadata } from "next";

const productionUrl = "https://blendlines.com";

function resolveSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL;

  if (
    configuredUrl &&
    !configuredUrl.includes("localhost") &&
    !configuredUrl.includes("127.0.0.1")
  ) {
    return configuredUrl.replace(/\/$/, "");
  }

  return productionUrl;
}

export const siteConfig = {
  name: "BlendLines",
  url: resolveSiteUrl(),
  title: "BlendLines (Blend Lines) — Free Open-Source Visual Kanban & Task Board",
  description:
    "BlendLines is a calm, free, open-source visual Kanban task board for freelancers and small teams. Organize client work, share live client portals, or self-host under MIT.",
  shortDescription:
    "A calm, open-source visual task board for freelancers, solo operators, and small teams.",
  creator: "Ollie Micek",
  githubUrl: "https://github.com/bigolsss/blendlines.com",
  twitterHandle: "@blendlinesapp",
  ogImage: "/og-image.jpg",
  twitterImage: "/twitter-image.jpg",
};

export const defaultKeywords = [
  "blendlines",
  "blend lines",
  "blended lines",
  "visual task management",
  "kanban board for freelancers",
  "open source kanban board",
  "free open source task board",
  "self hosted kanban board",
  "freelancer task management",
  "client update portal",
  "client portal for freelancers",
  "free trello alternative",
  "mobile kanban board",
  "small team task board",
  "client work organizer",
  "personal task board",
  "lightweight project management",
  "AI task breakdown",
  "project workflow board",
];

export function absoluteUrl(path = "/") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url}${normalizedPath}`;
}

export function buildOgImageUrl({
  title,
  eyebrow,
  subtitle,
  meta,
}: {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  meta?: string;
}) {
  const params = new URLSearchParams();
  params.set("title", title);
  if (eyebrow) params.set("eyebrow", eyebrow);
  if (subtitle) params.set("subtitle", subtitle);
  if (meta) params.set("meta", meta);
  return `/og?${params.toString()}`;
}

type CreatePageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  image?: string;
  ogEyebrow?: string;
  ogMeta?: string;
  type?: "website" | "article";
  noIndex?: boolean;
  article?: {
    author?: string;
    publishedTime?: string;
    modifiedTime?: string;
    section?: string;
    tags?: string[];
  };
};

export function createPageMetadata({
  title,
  description,
  path,
  keywords,
  image,
  ogEyebrow,
  ogMeta,
  type = "website",
  noIndex = false,
  article,
}: CreatePageMetadataOptions): Metadata {
  const resolvedImage =
    image ??
    (path !== "/" && !noIndex
      ? buildOgImageUrl({
          title,
          eyebrow: ogEyebrow || article?.section || "BlendLines",
          subtitle: description,
          meta: ogMeta,
        })
      : siteConfig.ogImage);
  const imageUrl = absoluteUrl(resolvedImage);
  const imageType = resolvedImage.startsWith("/og?") ? "image/png" : "image/jpeg";
  const twitterImageUrl =
    resolvedImage === siteConfig.ogImage
      ? absoluteUrl(siteConfig.twitterImage)
      : imageUrl;
  const url = absoluteUrl(path);

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.name,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          type: imageType,
          alt: `${title} - ${siteConfig.name}`,
        },
      ],
      locale: "en_US",
      type,
      ...(article && {
        publishedTime: article.publishedTime,
        modifiedTime: article.modifiedTime || article.publishedTime,
        authors: article.author ? [article.author] : undefined,
        section: article.section,
        tags: article.tags,
      }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [twitterImageUrl],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
        }
      : undefined,
  };
}
