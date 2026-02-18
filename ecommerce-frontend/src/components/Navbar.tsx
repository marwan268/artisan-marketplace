import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, ShoppingCart } from "lucide-react";
import AuthDialog from "@/components/auth/AuthDialog";

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <header className="border-b border-zinc-200 bg-zinc-100">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-3 md:gap-6">
          <Link
            to="/"
            className="flex items-center gap-3 text-zinc-900"
            onClick={closeMobileMenu}
          >
            <span className="text-3xl font-semibold tracking-tight">
              ARTISAN-MA
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-8 text-sm text-zinc-700 md:flex">
          <Link className="transition hover:text-zinc-950" to="/">
            Home
          </Link>
          <Link className="transition hover:text-zinc-950" to="/about">
            About
          </Link>
          <a className="transition hover:text-zinc-950" href="#">
            Shop
          </a>
          <a className="transition hover:text-zinc-950" href="#">
            Contact
          </a>
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 md:flex">
            <AuthDialog buttonClassName="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 transition hover:bg-zinc-700" />
          </div>

          <div className="flex items-center gap-3">
            <button
              className="relative rounded-md p-2 text-zinc-700 transition hover:bg-zinc-200 hover:text-zinc-900"
              aria-label="Open cart"
            >
              <ShoppingCart className="h-6 w-6" />
              <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-zinc-900 px-1 text-xs font-semibold text-zinc-100">
                2
              </span>
            </button>

            <button
              className="rounded-md p-2 text-zinc-700 transition hover:bg-zinc-200 hover:text-zinc-900 md:hidden"
              aria-label="Toggle navigation menu"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            >
              {isMobileMenuOpen ? (
                <X className="h-7 w-7" />
              ) : (
                <Menu className="h-7 w-7" />
              )}
            </button>
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="border-t border-zinc-200 bg-zinc-50 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link className="text-zinc-800" to="/" onClick={closeMobileMenu}>
              Home
            </Link>
            <Link
              className="text-zinc-800"
              to="/about"
              onClick={closeMobileMenu}
            >
              About
            </Link>
            <a className="text-zinc-800" href="#" onClick={closeMobileMenu}>
              Shop
            </a>
            <a className="text-zinc-800" href="#" onClick={closeMobileMenu}>
              Contact
            </a>
          </div>

          <div className="mt-4">
            <AuthDialog buttonClassName="w-full rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 transition hover:bg-zinc-700" />
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
