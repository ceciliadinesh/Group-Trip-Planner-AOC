export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1300px] items-center justify-between px-4">
        <div className="flex items-center gap-2 font-serif text-xl font-bold">
          <span></span>
          Mumbai Group Trip Planner
        </div>
        <nav className="hidden gap-8 text-sm text-muted-foreground sm:flex">
          <a href="#plan" className="hover:text-primary">Plan</a>
          <a href="#results" className="hover:text-primary">Your journey</a>
        </nav>
      </div>
    </header>
  );
}
