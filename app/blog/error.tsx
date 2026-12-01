"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-white font-sans flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8 flex justify-center">
          <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center">
            <AlertCircle className="w-12 h-12 text-red-500" />
          </div>
        </div>

        <h1 className="text-4xl font-black mb-4 tracking-tight">
          BLOG ERROR
        </h1>

        <p className="text-gray-600 mb-8 leading-relaxed">
          Something went wrong while loading the blog. Don't worry, your tasks are safe. Let's try again.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={reset}
            className="bg-red-500 hover:bg-red-600 text-white font-bold tracking-[0.05em] uppercase rounded-none border border-red-600">
            Try Again
          </Button>
          <Link href="/blog">
            <Button
              variant="outline"
              className="w-full sm:w-auto font-bold tracking-[0.05em] uppercase rounded-none border-2">
              Blog Index
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
