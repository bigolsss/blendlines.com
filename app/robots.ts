import { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/auth/callback", "/client/", "/c/"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
