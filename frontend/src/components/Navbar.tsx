import { Link2 } from "lucide-react";
import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 shadow-lg shadow-brand-500/30 group-hover:shadow-brand-500/50 transition-shadow">
              <Link2 className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-black tracking-tight text-white">
              MLink
              <span className="text-brand-400">.</span>
            </span>
          </Link>

          {/* Nav links */}
          <nav className="flex items-center gap-1">
            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all"
            >
              Home
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
