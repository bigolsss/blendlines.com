import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Demo",
  description:
    "Try BlendLines with a pre-filled demo board. See how it works without signing up.",
  path: "/demo",
  noIndex: true,
});

export default function DemoLayout({ children }: { children: ReactNode }) {
  return children;
}
