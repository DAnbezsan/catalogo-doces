
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { Cart } from './components/Cart';
import { Category, Product, CartItem } from './types';
import { PRODUCTS } from './constants';

const App: React.FC = () => {
  const [showCatalog, setShowCatalog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category>(Category.ALL);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(product => {
      const matchesCategory = selectedCategory === Category.ALL || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           product.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const addToCart = useCallback((product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  }, []);

  const updateQuantity = useCallback((id: string, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCartItems(prev => prev.filter(item => id !== item.id));
  }, []);

  const handleChooseCategoryAndEnter = (category: Category) => {
    setSelectedCategory(category);
    setShowCatalog(true);
  };

  const cartCount = useMemo(() => cartItems.reduce((sum, item) => sum + item.quantity, 0), [cartItems]);

  // Fechar imagem com a tecla Esc
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedImage(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  // TELA INICIAL
  if (!showCatalog) {
    return (
      <div className="h-screen w-full bg-amber-50 overflow-hidden flex flex-col items-center justify-center px-4 relative">
        <div className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay" style={{ backgroundImage: 'radial-gradient(#800000 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        
        <div className="max-w-6xl mx-auto text-center relative z-10 animate-fade-in">
          <div className="inline-block px-4 py-1 mb-6 border-y-2 border-red-900/20 text-red-900 text-[10px] font-black uppercase tracking-[0.4em]">
            Tradição & Qualidade Imperial
          </div>
          
          <div className="relative mb-12 h-64 md:h-80 flex items-center justify-center">
             <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[14rem] md:text-[30rem] font-serif font-black tracking-tighter text-red-900/5 pointer-events-none select-none z-0">
               Paty
             </span>
             
             <div className="relative z-10 flex flex-col items-center justify-center transform translate-y-10 md:translate-y-20">
                <h2 className="text-5xl md:text-9xl font-serif font-black text-red-900 drop-shadow-[0_10px_20px_rgba(0,0,0,0.1)] uppercase tracking-tight text-center">
                  Petiscos & <span className="italic font-medium lowercase opacity-95">doces</span>
                </h2>
             </div>
          </div>

          <div className="flex flex-col items-center gap-12">
            <p className="text-red-900/80 text-xl md:text-2xl font-medium italic max-w-lg">O que deseja saborear hoje?</p>
            
            <div className="flex flex-wrap justify-center gap-4 md:gap-8 w-full max-w-2xl">
              <button onClick={() => handleChooseCategoryAndEnter(Category.SAVORY)} className="flex-1 min-w-[140px] bg-red-800 hover:bg-red-900 text-amber-400 px-6 py-6 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] md:text-xs transition-all shadow-2xl hover:scale-105 active:scale-95 border-b-8 border-red-950 flex flex-col items-center gap-2">Salgados</button>
              <button onClick={() => handleChooseCategoryAndEnter(Category.SWEET)} className="flex-1 min-w-[140px] bg-red-800 hover:bg-red-900 text-amber-400 px-6 py-6 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] md:text-xs transition-all shadow-2xl hover:scale-105 active:scale-95 border-b-8 border-red-950 flex flex-col items-center gap-2">Doces</button>
              <button onClick={() => handleChooseCategoryAndEnter(Category.ALL)} className="w-full sm:w-auto bg-white hover:bg-stone-50 text-red-900 px-10 py-6 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] md:text-xs transition-all shadow-2xl hover:scale-105 active:scale-95 border-b-8 border-stone-200">Ver Todos</button>
            </div>
          </div>
        </div>
        <style>{`
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in { animation: fade-in 1.2s cubic-bezier(0.23, 1, 0.32, 1) forwards; }
        `}</style>
      </div>
    );
  }

  // TELA DE CATÁLOGO
  return (
    <div className="min-h-screen selection:bg-red-100 selection:text-red-900 bg-stone-50 animate-fade-in-quick">
      <Header />
      
      <section className="bg-white border-b border-stone-200 sticky top-[72px] z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 md:py-6">
          <div className="flex flex-col lg:flex-row gap-4 md:gap-6 items-center">
            
            <div className="relative w-full lg:max-w-md group">
              <input 
                type="text" 
                placeholder="Pesquisar..." 
                className="w-full pl-10 pr-4 py-3 md:pl-12 md:pr-6 md:py-4 rounded-xl text-stone-800 bg-stone-100 focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-400/20 transition-all border border-transparent focus:border-amber-400 font-medium text-sm md:text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-5 md:w-5 absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            <div className="grid grid-cols-2 lg:flex bg-stone-100 p-1 rounded-xl w-full lg:w-auto gap-1">
              {Object.values(Category).map((category, idx) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-2 md:px-6 md:py-3 rounded-lg text-[9px] md:text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                    selectedCategory === category 
                    ? 'bg-white text-red-900 shadow-sm border-b-2 border-red-800' 
                    : 'text-stone-500 hover:text-stone-800'
                  } ${category === Category.ALL ? 'col-span-2 lg:col-span-1' : 'col-span-1'}`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-8">
            {filteredProducts.map(product => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onAddToCart={addToCart}
                onImageClick={(url) => setZoomedImage(url)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-stone-400 italic">
            Nenhuma delícia encontrada...
          </div>
        )}
      </main>

      <Cart 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        items={cartItems} 
        onUpdateQuantity={updateQuantity}
        onRemove={removeFromCart}
      />

      {/* Lightbox / Zoom da Imagem */}
      {zoomedImage && (
        <div 
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm animate-fade-in-quick p-4 cursor-zoom-out"
          onClick={() => setZoomedImage(null)}
        >
          <button 
            className="absolute top-6 right-6 text-white bg-white/10 p-3 rounded-full hover:bg-white/20 transition-all border border-white/20"
            onClick={(e) => { e.stopPropagation(); setZoomedImage(null); }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img 
            src={zoomedImage} 
            alt="Visualização" 
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {cartCount > 0 && (
        <button 
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-6 right-6 lg:hidden bg-red-800 text-white p-4 rounded-full shadow-2xl z-40 active:scale-95 transition-transform border-b-4 border-red-950"
        >
          <div className="relative">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <span className="absolute -top-2 -right-2 bg-amber-400 text-red-900 text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
              {cartCount}
            </span>
          </div>
        </button>
      )}

      <style>{`
        @keyframes fade-in-quick { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scale-up { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .animate-fade-in-quick { animation: fade-in-quick 0.3s ease-out forwards; }
        .animate-scale-up { animation: scale-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </div>
  );
};

export default App;
