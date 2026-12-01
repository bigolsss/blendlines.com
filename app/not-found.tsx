import { Button } from "@/components/ui/button";
import Link from "next/link";
import { FileX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white font-sans flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8 flex justify-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center">
            <FileX className="w-12 h-12 text-gray-500" />
          </div>
        </div>

        <h1 className="text-4xl font-black mb-4 tracking-tight">
          PAGE NOT FOUND
        </h1>

        <p className="text-gray-600 mb-8 leading-relaxed">
          The page you're looking for doesn't exist. It might have been moved, deleted, or you might have mistyped the URL.
        </p>

        <Link href="/">
          <Button className="bg-red-500 hover:bg-red-600 text-white font-bold tracking-[0.05em] uppercase rounded-none border border-red-600">
            Go Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
