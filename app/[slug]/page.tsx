import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createPageMetadata } from "@/lib/seo";
import FlowBoard from "../page";

// Define valid slugs and their configurations
const VALID_SLUGS = {
  indie: {
    title: "Indie Dev Task Board",
    description:
      "A visual task board demo for indie developers juggling product work, bugs, launches, and admin in one calmer workflow.",
    demoSet: "indie",
  },
  student: {
    title: "Student Life Task Board",
    description:
      "A visual task board demo for students sorting classes, assignments, errands, and personal goals without a heavyweight planner.",
    demoSet: "student",
  },
  solodev: {
    title: "Solo Developer Task Board",
    description:
      "A visual task board demo for solo developers managing features, fixes, feedback, and launch work in one readable place.",
    demoSet: "solodev",
  },
  vc: {
    title: "Venture Capital Task Board",
    description:
      "A visual task board demo for tracking deal flow, follow-ups, research, and portfolio requests in a lightweight workflow.",
    demoSet: "vc",
  },
  startup: {
    title: "Startup Task Board",
    description:
      "A visual task board demo for founders sorting product work, launch tasks, support follow-ups, and weekly priorities.",
    demoSet: "startup",
  },
  plasticiet: {
    title: "Plasticiet Task Board",
    description:
      "A custom BlendLines task board demo for organizing production tasks, client updates, and project handoffs.",
    demoSet: "plasticiet",
  },
} as const;

type SlugPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

// 404 unknown slugs instead of caching a page for each one
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(VALID_SLUGS).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: SlugPageProps): Promise<Metadata> {
  const { slug } = await params;

  if (!isValidSlug(slug)) {
    return {};
  }

  const config = VALID_SLUGS[slug];

  return {
    ...createPageMetadata({
      title: config.title,
      description: config.description,
      path: `/${slug}`,
      keywords: [
        "visual task board demo",
        "kanban task board",
        "task management workflow",
        config.title.toLowerCase(),
      ],
    }),
    robots: { index: false, follow: true },
  };
}

function isValidSlug(slug: string): slug is keyof typeof VALID_SLUGS {
  return slug in VALID_SLUGS;
}

export default async function SlugPage({ params }: SlugPageProps) {
  const { slug } = await params;

  // Check if slug is valid
  if (!isValidSlug(slug)) {
    notFound();
  }

  const config = VALID_SLUGS[slug];

  return (
    <div>
      {/* Pass the demo set configuration to FlowBoard */}
      <FlowBoard demoSet={config.demoSet} />
    </div>
  );
}
