import React, { useState } from 'react';
import { ShoppingCart, Search, Menu, X, Armchair } from 'lucide-react';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const navLinks = [
    { name: 'Home', href: '#' },
    { name: 'About', href: '#about' },
    { name: 'Shop', href: '#shop' },
    { name: 'Contact', href: '#contact' },
  ];

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <nav className="sticky top-0 left-0 right-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      {/* Responsive padding - 20px on mobile, 100px on desktop */}
      <div className="mx-auto px-5 sm:px-5 md:px-[100px]">
        <div className="flex items-center justify-between min-h-[48px] py-3 md:py-[24px]">
          
          {/* Logo - Made responsive */}
          <div className="flex items-center flex-shrink-0">
            <a href="/" className="flex items-center">
              <div className="w-[120px] md:w-[193px] h-auto">
                <div className="flex flex-row gap-1 text-2xl items-center"><Armchair /><div className="">Artisan</div></div>
              </div>
            </a>
          </div>

          {/* Desktop Navigation - Centered */}
          <div className="hidden md:flex items-center absolute left-1/2 transform -translate-x-1/2">
            <div className="flex items-center space-x-[60px]">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200 relative group text-base"
                >
                  {link.name}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gray-900 transition-all duration-300 group-hover:w-full"></span>
                </a>
              ))}
            </div>
          </div>

          {/* Icons - Right side (Desktop only) */}
          <div className="hidden md:flex items-center space-x-4">
            <button
              className="text-gray-700 hover:text-gray-900 focus:outline-none"
              aria-label="Search"
            >
              <Search className='size-4' />
            </button>
            
            <button
              className="text-gray-700 hover:text-gray-900 focus:outline-none"
              aria-label="Shopping cart"
            >
              <ShoppingCart className='size-4' />
            </button>
          </div>

          {/* Mobile menu buttons */}
          <div className="md:hidden flex items-center space-x-6">
            <button
              className="text-gray-700 hover:text-gray-900 focus:outline-none p-1"
              aria-label="Shopping cart"
            >
              <ShoppingCart className='size-5' />
            </button>
            
            <button
              onClick={toggleMobileMenu}
              className="text-gray-700 hover:text-gray-900 focus:outline-none p-1"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMobileMenuOpen ? (
                <X className='size-6' />
              ) : (
                <Menu className='size-6' />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
          <div className="px-5 py-3 space-y-2">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-3 text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200 text-base border-b border-gray-100 last:border-b-0"
              >
                {link.name}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;