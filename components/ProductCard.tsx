import React from 'react';
import { Product } from '../types';
import { MapPin, Clock, Plus, Award, TrendingDown, TrendingUp, Minus } from 'lucide-react';

interface PriceStats {
  min: number;
  max: number;
  avg: number;
}

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => void;
  stats?: PriceStats;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAdd, stats }) => {
  const isBestPrice = stats && product.price <= stats.min;
  
  // Calculate relative position for the thermometer (0 to 100%)
  let relativePrice = 0;
  if (stats && stats.max > stats.min) {
    relativePrice = ((product.price - stats.min) / (stats.max - stats.min)) * 100;
  }
  // Clamp between 5% and 95% for visual padding
  relativePrice = Math.min(Math.max(relativePrice, 5), 95);

  return (
    <div className={`relative bg-white rounded-xl shadow-sm border transition-all duration-300 overflow-hidden flex flex-col h-full group ${isBestPrice ? 'border-green-200 shadow-md ring-1 ring-green-100' : 'border-gray-100 hover:shadow-md'}`}>
      
      {/* Best Price Badge */}
      {isBestPrice && (
        <div className="absolute top-0 right-0 bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg z-10 flex items-center shadow-sm">
          <Award size={10} className="mr-1" />
          MELHOR PREÇO
        </div>
      )}

      <div className="p-4 flex-grow">
        {/* Category & Price */}
        <div className="flex justify-between items-start mb-2 mt-1">
          <span className="inline-block px-2 py-1 text-[10px] uppercase font-bold tracking-wider bg-gray-50 text-gray-500 rounded-md">
            {product.category}
          </span>
          <div className="text-right">
            <span className={`block font-bold text-xl ${isBestPrice ? 'text-green-600' : 'text-gray-800'}`}>
              R$ {product.price.toFixed(2).replace('.', ',')}
            </span>
            <span className="text-xs text-gray-400 font-medium">/{product.unit}</span>
          </div>
        </div>
        
        {/* Name */}
        <h3 className="font-medium text-gray-800 text-sm md:text-base leading-tight mb-4 line-clamp-2 h-[2.5rem]" title={product.name}>
          {product.name}
        </h3>

        {/* Price Thermometer */}
        {stats && stats.max > stats.min && (
           <div className="mb-4">
             <div className="flex justify-between text-[10px] text-gray-400 mb-1">
               <span className="flex items-center text-green-600"><TrendingDown size={10} className="mr-0.5"/> Barato</span>
               <span className="flex items-center text-red-400">Caro <TrendingUp size={10} className="ml-0.5"/></span>
             </div>
             <div className="h-1.5 w-full bg-gray-100 rounded-full relative overflow-hidden">
               <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-green-400 via-yellow-400 to-red-400 w-full opacity-30"></div>
               <div 
                  className="absolute top-0 bottom-0 w-3 h-3 -mt-[3px] bg-white border-2 border-blue-500 rounded-full shadow-sm transform -translate-x-1/2 transition-all duration-500"
                  style={{ left: `${relativePrice}%` }}
               ></div>
             </div>
           </div>
        )}

        {/* Info Metadata */}
        <div className="space-y-1.5 border-t border-gray-50 pt-3">
          <div className="flex items-start text-xs text-gray-600">
            <MapPin size={12} className="mr-1.5 mt-0.5 flex-shrink-0 text-blue-400" />
            <span className="truncate font-medium">{product.store}</span>
          </div>
          <div className="flex items-center text-xs text-gray-400 ml-4">
            <span className="truncate">{product.location}</span>
          </div>
          <div className="flex items-center text-xs text-gray-400">
            <Clock size={12} className="mr-1.5 flex-shrink-0" />
            <span>{product.lastUpdated}</span>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="px-4 pb-4 mt-auto">
        <button 
          onClick={() => onAdd(product)}
          className={`w-full flex items-center justify-center space-x-2 py-2.5 rounded-lg font-bold text-sm transition-all active:scale-95 ${
            isBestPrice 
              ? 'bg-green-50 hover:bg-green-100 text-green-700' 
              : 'bg-blue-50 hover:bg-blue-100 text-blue-600'
          }`}
        >
          <Plus size={16} />
          <span>Adicionar</span>
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
