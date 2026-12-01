import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen bg-white font-sans flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-red-500 animate-spin mx-auto mb-4" />
        <p className="text-gray-600 font-medium tracking-[0.05em] uppercase text-sm">
          Loading...
        </p>
      </div>
    </div>
  );
}
