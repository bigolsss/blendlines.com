import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/seo";

type ClientLayoutProps = {
  children: ReactNode;
  params: Promise<{
    userId: string;
  }>;
};

export async function generateMetadata({
  params,
}: ClientLayoutProps): Promise<Metadata> {
  const { userId } = await params;

  return createPageMetadata({
    title: "Client Task Update",
    description: "Private client-facing task updates from BlendLines.",
    path: `/client/${userId}`,
    noIndex: true,
  });
}

export default function ClientLayout({ children }: ClientLayoutProps) {
  return children;
}
