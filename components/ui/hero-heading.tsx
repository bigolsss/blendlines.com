import React from "react";

interface HeroHeadingProps {
  firstLine: string;
  secondLine: string;
  size?: "default" | "large";
  className?: string;
}

export function HeroHeading({
  firstLine,
  secondLine,
  size = "default",
  className = "",
}: HeroHeadingProps) {
  const sizeClasses = {
    default: "text-[clamp(2.4rem,5vw,4.75rem)]",
    large: "text-[clamp(2.9rem,7vw,6.8rem)]",
  };

  const selectedSize = sizeClasses[size];

  return (
    <h1 className={`mb-6 space-y-1 ${className}`}>
      <div
        className={`${selectedSize} text-balance break-words hyphens-auto font-black uppercase tracking-[-0.04em] leading-[0.92] text-foreground`}>
        {firstLine}
      </div>
      <div
        className={`${selectedSize} text-balance break-words hyphens-auto font-black uppercase tracking-[-0.04em] leading-[0.92] text-muted-foreground`}>
        {secondLine}
      </div>
    </h1>
  );
}

// For blog posts and other pages with large headings
export function BlogHeading({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={`mb-4 text-[clamp(1.75rem,3vw,3rem)] font-black leading-[0.92] tracking-[-0.03em] text-foreground ${className}`}>
      {children}
    </h2>
  );
}
