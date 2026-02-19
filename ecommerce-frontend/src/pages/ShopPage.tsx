import { useState } from 'react';
import { 
  Truck, 
  ShieldCheck, 
  RotateCcw, 
  Hammer
} from 'lucide-react';
import ProductGrid from '../components/sections/ProductGrid';
import ProductFilters from '../components/sections/ProductFilters';

const ShopPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSellers, setSelectedSellers] = useState<string[]>([]); // Add this

  return (
    <div className="min-h-screen bg-white pt-20">
      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-br from-gray-50 to-white border-b border-gray-100">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Discover Our
              <br />
              <span className="text-amber-600">Collection</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Handcrafted furniture that brings Moroccan artistry and modern design to your home
            </p>
            
            {/* Category Pills */}
            <div className="flex flex-wrap justify-center gap-3">
              {['All', 'Métal', 'Textile', 'Céramique'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === cat
                      ? 'bg-amber-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-amber-50 border border-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Shop Content */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters */}
            <div className="lg:w-1/4">
              <ProductFilters
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onSellerChange={setSelectedSellers} // Pass the seller change handler
              />
            </div>

            {/* Product Grid */}
            <div className="lg:w-3/4">
              <ProductGrid 
                category={selectedCategory}
                searchQuery={searchQuery}
                selectedSellers={selectedSellers} // Pass selected sellers
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Banner with Lucide Icons */}
      <section className="py-16 bg-amber-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { icon: <Truck className="w-8 h-8 text-amber-600" />, title: "Free Shipping", desc: "On orders over $99" },
              { icon: <ShieldCheck className="w-8 h-8 text-amber-600" />, title: "Secure Payment", desc: "100% secure transactions" },
              { icon: <RotateCcw className="w-8 h-8 text-amber-600" />, title: "30-Day Returns", desc: "Easy return policy" },
              { icon: <Hammer className="w-8 h-8 text-amber-600" />, title: "Artisan Crafted", desc: "Authentic Moroccan pieces" }
            ].map((item, i) => (
              <div key={i} className="text-center group hover:transform hover:scale-105 transition-transform duration-300">
                <div className="mb-3 flex justify-center">
                  <div className="p-3 bg-white rounded-full shadow-sm group-hover:shadow-md transition-shadow">
                    {item.icon}
                  </div>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ShopPage;