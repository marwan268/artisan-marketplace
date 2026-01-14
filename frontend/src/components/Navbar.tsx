import { ChevronDown, Menu, Search, ShoppingBag } from "lucide-react";

export default function Navbar() {
  return (
    <header className="w-full border-b border-primary-25 bg-primary-15">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">

        {/* Mobile Left */}
        <div className="flex items-center gap-3 md:hidden">
          <Menu className="h-6 w-6 text-primary-100" />
          <Search className="h-6 w-6 text-primary-100" />
        </div>

        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded bg-primary-100"></div>
          
        </div>

        {/* Desktop Search */}
        <div className="hidden flex-1 px-10 md:flex">
          <div className="flex w-full items-center rounded-full border border-primary-25 bg-white px-4 py-2">
            <span className="mr-3 text-sm text-dark-75">
              All Categories
            </span>
             <ChevronDown className="h-3 w-3 text-dark-50" />
             <div className="mx-3 h-5 w-px bg-primary-25"></div>
            <input
              type="text"
              placeholder="Write to search..."
              className="flex-1 bg-transparent text-sm outline-none"
            />
            <button className="ml-3 rounded-full bg-primary-100 p-2 text-white">
              <Search className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-4">
          <button className="hidden text-sm font-medium text-primary-100 md:block">
            Sign In
          </button>
          <ShoppingBag className="h-6 w-6 text-primary-100" />
        </div>

      </div>
    </header>
  );
}
