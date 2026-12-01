import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/seo";

type ShortClientLayoutProps = {
  children: ReactNode;
  params: Promise<{
    shareToken: string;
  }>;
};

export async function generateMetadata({
  params,
}: ShortClientLayoutProps): Promise<Metadata> {
  const { shareToken } = await params;

  return createPageMetadata({
    title: "Client Task Update",
    description: "Private client-facing task updates from BlendLines.",
    path: `/c/${shareToken}`,
    noIndex: true,
  });
}

export default function ShortClientLayout({
  children,
}: ShortClientLayoutProps) {
  return children;
}
