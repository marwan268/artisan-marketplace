import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Eye } from 'lucide-react';

interface ProductCardProps {
  product: {
    id: number;
    name: string;
    description: string;
    price: number;
    image: string;
    category: string;
    details: {
      artisan: string;
    };
  };
}

const ProductCard = ({ product }: ProductCardProps) => {
  return (
    <div className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100">
      {/* Image Container */}
      <div className="relative overflow-hidden aspect-square">
        <Link to={`/product/${product.id}`}>
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
        
        {/* Quick Action Buttons */}
        <div className="absolute bottom-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button className="p-2 bg-white rounded-full shadow-md hover:bg-amber-50 transition-colors">
            <Heart className="w-5 h-5 text-gray-700" />
          </button>
          <button className="p-2 bg-white rounded-full shadow-md hover:bg-amber-50 transition-colors">
            <Eye className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Category */}
        <div className="text-xs text-amber-600 font-semibold mb-2 uppercase tracking-wide">
          {product.category}
        </div>
        
        {/* Product Name */}
        <Link to={`/product/${product.id}`}>
          <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-amber-600 transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>
        
        {/* Artisan */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center">
            <span className="text-xs font-bold text-amber-800">
              {product.details.artisan.split(' ').map(n => n[0]).join('')}
            </span>
          </div>
          <span className="text-sm text-gray-600">{product.details.artisan}</span>
        </div>
        
        {/* Price */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xl font-bold text-gray-900">${product.price}</span>
        </div>
        
        {/* Add to Cart Button */}
        <button className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2">
          <ShoppingCart className="w-5 h-5" />
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductCard;