import React from 'react';
import { X, ShoppingBag, Trash2, ChevronRight, Share2 } from 'lucide-react';
import { Product } from '../types';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  cart: Product[];
  onRemove: (id: string) => void;
}

const CartSidebar: React.FC<CartSidebarProps> = ({ isOpen, onClose, cart, onRemove }) => {
  const total = cart.reduce((sum, item) => sum + item.price, 0);

  const handleShare = () => {
    const text = `Minha Lista de Compras no Economiza+:\n\n${cart.map(i => `- ${i.name} (R$ ${i.price.toFixed(2)})`).join('\n')}\n\nTotal: R$ ${total.toFixed(2)}`;
    if (navigator.share) {
      navigator.share({ title: 'Lista de Compras', text }).catch(console.error);
    } else {
      navigator.clipboard.writeText(text);
      alert('Lista copiada para a área de transferência!');
    }
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-40 z-[60] backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div className={`fixed inset-y-0 right-0 w-full max-w-sm bg-white shadow-2xl z-[70] transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="bg-blue-600 text-white p-4 flex items-center justify-between shadow-md">
          <div className="flex items-center space-x-2">
            <ShoppingBag size={20} />
            <h2 className="font-bold text-lg">Meu Carrinho</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-blue-700 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <ShoppingBag size={48} className="mb-4 opacity-30" />
              <p>Seu carrinho está vazio.</p>
              <p className="text-sm mt-2">Adicione itens para calcular o total.</p>
            </div>
          ) : (
            cart.map((item, index) => (
              <div key={`${item.id}-${index}`} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-100 group">
                <div className="flex-1 min-w-0 mr-3">
                  <h4 className="font-medium text-gray-800 text-sm truncate">{item.name}</h4>
                  <div className="flex items-center text-xs text-gray-500 mt-1">
                    <span className="font-semibold text-blue-600">R$ {item.price.toFixed(2).replace('.', ',')}</span>
                    <span className="mx-1">•</span>
                    <span className="truncate max-w-[120px]">{item.store}</span>
                  </div>
                </div>
                <button 
                  onClick={() => onRemove(item.id)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-white">
          <div className="flex justify-between items-end mb-4">
            <span className="text-gray-500 text-sm">Total Estimado</span>
            <span className="text-2xl font-bold text-gray-800">R$ {total.toFixed(2).replace('.', ',')}</span>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
             <button 
                onClick={handleShare}
                disabled={cart.length === 0}
                className="flex items-center justify-center space-x-2 border border-gray-300 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
             >
               <Share2 size={18} />
               <span>Compartilhar</span>
             </button>
             <button 
                disabled={cart.length === 0}
                className="flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-green-200 disabled:opacity-50 disabled:shadow-none transition-all active:scale-95"
             >
               <span>Finalizar</span>
               <ChevronRight size={18} />
             </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default CartSidebar;
