import { Compass } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1300px] items-center justify-between px-4">
        <a href="#plan" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-600 ring-1 ring-orange-100">
            <Compass className="h-5 w-5" />
          </span>
          <span className="font-serif text-xl font-bold tracking-tight text-gray-900">
            Mumbai Group Trip Planner
          </span>
        </a>

        <nav className="hidden items-center gap-1 text-sm font-medium sm:flex">
          <a
            href="#plan"
            className="rounded-lg px-4 py-2 text-gray-600 transition-colors hover:bg-orange-50 hover:text-orange-600"
          >
            Plan
          </a>
          <a
            href="#results"
            className="rounded-lg px-4 py-2 text-gray-600 transition-colors hover:bg-orange-50 hover:text-orange-600"
          >
            Your journey
          </a>
        </nav>
      </div>
    </header>
  );
}