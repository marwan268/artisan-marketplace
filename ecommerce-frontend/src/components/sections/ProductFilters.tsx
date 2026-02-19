import { useState } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { categories, sellers } from '../../data/products';

interface ProductFiltersProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  onSearchChange: (query: string) => void;
  searchQuery: string;
  onSellerChange?: (sellers: string[]) => void; // Add this prop
}

const ProductFilters = ({ 
  selectedCategory, 
  onCategoryChange, 
  onSearchChange,
  searchQuery,
  onSellerChange 
}: ProductFiltersProps) => {
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 2000]);
  const [selectedSellers, setSelectedSellers] = useState<string[]>([]);

  const toggleSeller = (sellerName: string) => {
    const newSelectedSellers = selectedSellers.includes(sellerName)
      ? selectedSellers.filter(s => s !== sellerName)
      : [...selectedSellers, sellerName];
    
    setSelectedSellers(newSelectedSellers);
    
    // Call the callback if provided
    if (onSellerChange) {
      onSellerChange(newSelectedSellers);
    }
  };

  const clearFilters = () => {
    onCategoryChange('All');
    onSearchChange('');
    setPriceRange([0, 2000]);
    setSelectedSellers([]);
    if (onSellerChange) {
      onSellerChange([]);
    }
  };

  return (
    <>
      {/* Mobile Filter Button */}
      <div className="lg:hidden mb-6">
        <button
          onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
          className="w-full flex items-center justify-between bg-white border border-gray-200 rounded-lg px-4 py-3"
        >
          <span className="font-medium">Filters</span>
          {isMobileFiltersOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>

      {/* Filters Content */}
      <div className={`${isMobileFiltersOpen ? 'block' : 'hidden'} lg:block`}>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 sticky top-24">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
            <button 
              onClick={clearFilters}
              className="text-sm text-amber-600 hover:text-amber-700 flex items-center gap-1"
            >
              <X className="w-4 h-4" /> Clear all
            </button>
          </div>

          {/* Search */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search products..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            />
          </div>

          {/* Categories */}
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Categories</h4>
            <div className="space-y-2">
              {categories.map(category => (
                <label key={category} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="category"
                    value={category}
                    checked={selectedCategory === category}
                    onChange={() => onCategoryChange(category)}
                    className="text-amber-600 focus:ring-amber-500"
                  />
                  <span className="text-sm text-gray-600">{category}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Price Range</h4>
            <div className="space-y-4">
              <input
                type="range"
                min="0"
                max="2000"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                className="w-full accent-amber-600"
              />
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>${priceRange[0]}</span>
                <span>${priceRange[1]}</span>
              </div>
            </div>
          </div>

          {/* Sellers */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Sellers</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {sellers.map(seller => (
                <label key={seller.name} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedSellers.includes(seller.name)}
                    onChange={() => toggleSeller(seller.name)}
                    className="rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span className="text-sm text-gray-600">{seller.name}</span>
                  <span className="text-xs text-gray-400 ml-auto">({seller.products})</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductFilters;