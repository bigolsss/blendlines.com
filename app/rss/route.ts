import { NextResponse } from "next/server";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { absoluteUrl, siteConfig } from "@/lib/seo";

function generateRSS() {
  const siteUrl = siteConfig.url;
  const feedUrl = absoluteUrl("/rss");
  const latestTimestamp = Math.max(
    ...BLOG_POSTS.map((post) => new Date(`${post.date}T00:00:00Z`).getTime())
  );
  const latestDate = new Date(latestTimestamp).toUTCString();

  const items = BLOG_POSTS.map((post) => {
    const postUrl = absoluteUrl(`/blog/${post.slug}`);
    const pubDate = new Date(`${post.date}T00:00:00Z`).toUTCString();
    return `
      <item>
        <title><![CDATA[${post.title}]]></title>
        <link>${postUrl}</link>
        <description><![CDATA[${post.description}]]></description>
        <author>info@blendlines.com (${post.author})</author>
        <category><![CDATA[${post.category}]]></category>
        <pubDate>${pubDate}</pubDate>
        <guid isPermaLink="true">${postUrl}</guid>
      </item>`;
  }).join("");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>BlendLines Blog</title>
    <link>${siteUrl}/blog</link>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />
    <description>Honest takes on managing tasks, freelancer productivity, and indie development.</description>
    <language>en-us</language>
    <lastBuildDate>${latestDate}</lastBuildDate>
    <managingEditor>info@blendlines.com (Ollie Micek)</managingEditor>
    <webMaster>info@blendlines.com (Ollie Micek)</webMaster>${items}
  </channel>
</rss>`;

  return new NextResponse(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}

export const dynamic = "force-dynamic";
export const revalidate = 3600;

export async function GET() {
  return generateRSS();
}
