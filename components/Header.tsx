import React from 'react';
import { ShoppingCart, Menu, Sparkles, Settings } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  onToggleSmartMode: () => void;
  isSmartMode: boolean;
  onOpenSettings: () => void;
}

const Header: React.FC<HeaderProps> = ({ cartCount, onToggleSmartMode, isSmartMode, onOpenSettings }) => {
  return (
    <header className="bg-blue-600 text-white sticky top-0 z-50 shadow-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-white text-blue-600 p-1.5 rounded-lg font-bold text-xl">
            E+
          </div>
          <h1 className="font-bold text-lg md:text-xl tracking-tight">Economiza+ Alagoas</h1>
        </div>

        <div className="flex items-center space-x-4">
          <button 
            onClick={onToggleSmartMode}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              isSmartMode 
                ? 'bg-purple-500 text-white shadow-[0_0_10px_rgba(168,85,247,0.5)]' 
                : 'bg-blue-700 text-blue-100 hover:bg-blue-800'
            }`}
          >
            <Sparkles size={16} />
            <span className="hidden sm:inline">Assistente IA</span>
            <span className="sm:hidden">IA</span>
          </button>

          <button 
            onClick={onOpenSettings}
            className="p-2 hover:bg-blue-700 rounded-full transition-colors text-blue-100 hover:text-white"
            title="Configurações da API"
          >
            <Settings size={22} />
          </button>

          <button className="relative p-2 hover:bg-blue-700 rounded-full transition-colors">
            <ShoppingCart size={24} />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;