import { useState } from 'react';
import ProductCard from './ProductCard';
import { products } from '../../data/products';

interface ProductGridProps {
  category?: string;
  searchQuery?: string;
  selectedSellers?: string[];  // Add this prop
}

const ProductGrid = ({ 
  category = 'All', 
  searchQuery = '',
  selectedSellers = []  // Add this
}: ProductGridProps) => {
  const [sortBy, setSortBy] = useState('featured');
  
  const filteredProducts = products.filter(product => {
    const matchesCategory = category === 'All' || product.category === category;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeller = selectedSellers.length === 0 || 
                         selectedSellers.includes(product.details.artisan); // Add seller filter
    
    return matchesCategory && matchesSearch && matchesSeller;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch(sortBy) {
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      default:
        return 0;
    }
  });

  return (
    <div>
      {/* Header with results count and sorting */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
        <p className="text-gray-600 mb-4 sm:mb-0">
          Showing {sortedProducts.length} {sortedProducts.length === 1 ? 'product' : 'products'}
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor="sort" className="text-sm text-gray-600">Sort by:</label>
          <select
            id="sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          >
            <option value="featured">Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {sortedProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-50 rounded-2xl">
          <p className="text-xl text-gray-600">No products found</p>
          <p className="text-gray-500 mt-2">Try adjusting your filters or search</p>
        </div>
      )}
    </div>
  );
};

export default ProductGrid;