import { Compass } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="mx-auto flex max-w-[1300px] flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-gray-500">
        <span className="flex items-center gap-2 font-medium text-gray-700">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
            <Compass className="h-4 w-4" />
          </span>
          Mumbai Group Trip Planner
        </span>
        <span>© 2026 · Discover more. Travel better.</span>
      </div>
    </footer>
  );
}