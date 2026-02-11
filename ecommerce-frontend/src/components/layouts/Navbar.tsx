import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Search, Menu, X } from 'lucide-react';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Shop', path: '/shop' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="mx-auto px-5 sm:px-5 md:px-[100px]">
        <div className="flex items-center justify-between min-h-[48px] py-3 md:py-[24px]">
          
          {/* Logo with image */}
          <div className="flex items-center flex-shrink-0">
              <Link to="/" className="flex items-center">
                  <img 
                      src="../public/logo.png" 
                      alt="INFURNISH Logo" 
                     className="h-auto max-h-12 w-auto max-w-[180px]" 
                    />
               </Link>
          </div>
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center absolute left-1/2 transform -translate-x-1/2">
            <div className="flex items-center space-x-[60px]">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200 relative group text-base"
                >
                  {link.name}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gray-900 transition-all duration-300 group-hover:w-full"></span>
                </Link>
              ))}
            </div>
          </div>

          {/* Desktop Icons */}
          <div className="hidden md:flex items-center space-x-6">
            <button 
              className="text-gray-700 hover:text-gray-900 focus:outline-none transition-colors"
              aria-label="Search"
            >
              <Search className='size-5' />
            </button>
            <button 
              className="text-gray-700 hover:text-gray-900 focus:outline-none transition-colors"
              aria-label="Shopping cart"
            >
              <ShoppingCart className='size-5' />
            </button>
          </div>

          {/* Mobile Icons */}
          <div className="flex md:hidden items-center space-x-6">
            <button 
              className="text-gray-700 hover:text-gray-900 focus:outline-none transition-colors"
              aria-label="Shopping cart"
            >
              <ShoppingCart className='size-5' />
            </button>
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-700 hover:text-gray-900 focus:outline-none transition-colors"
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

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg animate-fadeIn">
          <div className="px-5 py-3 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-3 text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200 text-base border-b border-gray-100 last:border-b-0"
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;