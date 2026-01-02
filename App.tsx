
import React, { useState, useEffect } from 'react';
import { ShoppingCart, Calendar as CalendarIcon, Bell, Plus, Trash2, ExternalLink, ArrowDown, Info, Globe, Image as ImageIcon, CheckCircle2, Link as LinkIcon } from 'lucide-react';
import { Product, Reminder, Store, ViewMode, Currency, CurrencySymbols, ExchangeRates } from './types';
import { fetchProductData, simulatePriceDrop } from './services/priceService';
import AuraCalendar from './components/AuraCalendar';

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.TRACKER);
  const [products, setProducts] = useState<Product[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [selectedStore, setSelectedStore] = useState<Store>(Store.AMAZON);
  const [targetPrice, setTargetPrice] = useState<string>('');
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(Currency.USD);
  const [imageUrl, setImageUrl] = useState<string>('');
  
  // Load data
  useEffect(() => {
    const savedProducts = localStorage.getItem('aura_products');
    const savedReminders = localStorage.getItem('aura_reminders');
    const savedCurrency = localStorage.getItem('aura_currency');
    
    if (savedProducts) setProducts(JSON.parse(savedProducts));
    if (savedReminders) setReminders(JSON.parse(savedReminders));
    if (savedCurrency) setSelectedCurrency(savedCurrency as Currency);

    // Request Notification Permissions
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  // Save data
  useEffect(() => {
    localStorage.setItem('aura_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('aura_reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem('aura_currency', selectedCurrency);
  }, [selectedCurrency]);

  // Periodic Check Simulation
  useEffect(() => {
    const interval = setInterval(() => {
      if (products.length > 0 && Math.random() > 0.8) {
        const idx = Math.floor(Math.random() * products.length);
        const updated = simulatePriceDrop(products[idx]);
        
        const newProducts = [...products];
        newProducts[idx] = updated;
        setProducts(newProducts);

        if (Notification.permission === "granted") {
          const symbol = CurrencySymbols[selectedCurrency];
          const rate = ExchangeRates[selectedCurrency];
          const displayPrice = (updated.currentPrice * rate).toFixed(2);
          
          new Notification(`Price Drop Alert!`, {
            body: `${updated.name} is now ${symbol}${displayPrice} on ${updated.store}!`,
            icon: updated.image
          });
        }
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [products, selectedCurrency]);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl) return;
    setLoading(true);
    try {
      const data = await fetchProductData(newUrl, selectedStore);
      const product: Product = {
        ...(data as Product),
        image: imageUrl || (data.image as string),
        targetPrice: targetPrice ? parseFloat(targetPrice) / ExchangeRates[selectedCurrency] : 0,
        trackedAt: Date.now(),
      };
      setProducts([product, ...products]);
      setNewUrl('');
      setTargetPrice('');
      setImageUrl('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const removeProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const addReminder = (reminder: Reminder) => {
    setReminders([...reminders, reminder]);
  };

  const removeReminder = (id: string) => {
    setReminders(reminders.filter(r => r.id !== id));
  };

  const formatPrice = (usdPrice: number) => {
    const rate = ExchangeRates[selectedCurrency];
    const symbol = CurrencySymbols[selectedCurrency];
    return `${symbol}${(usdPrice * rate).toFixed(2)}`;
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="py-8 px-6 flex flex-wrap gap-6 justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-cyan-400 to-purple-600 rounded-xl flex items-center justify-center aura-shadow-cyan">
            <Bell className="text-white w-6 h-6" />
          </div>
          <h1 className="text-3xl font-bold tracking-tighter aura-text-glow text-white">AuraTrack</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="glass flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10">
            <Globe size={16} className="text-gray-400" />
            <select 
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value as Currency)}
              className="bg-transparent text-sm font-bold text-white focus:outline-none appearance-none cursor-pointer pr-1"
            >
              <option value={Currency.USD} className="bg-[#111]">USD ($)</option>
              <option value={Currency.EUR} className="bg-[#111]">EUR (€)</option>
              <option value={Currency.GBP} className="bg-[#111]">GBP (£)</option>
            </select>
          </div>

          <nav className="glass p-1 rounded-2xl flex gap-1">
            <button 
              onClick={() => setViewMode(ViewMode.TRACKER)}
              className={`px-6 py-2 rounded-xl transition-all flex items-center gap-2 ${viewMode === ViewMode.TRACKER ? 'bg-white/10 text-cyan-400 shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              <ShoppingCart size={18} />
              Tracker
            </button>
            <button 
              onClick={() => setViewMode(ViewMode.CALENDAR)}
              className={`px-6 py-2 rounded-xl transition-all flex items-center gap-2 ${viewMode === ViewMode.CALENDAR ? 'bg-white/10 text-purple-400 shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              <CalendarIcon size={18} />
              Calendar
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-6 max-w-7xl mx-auto w-full text-white">
        {viewMode === ViewMode.TRACKER ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left: Input Form */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="glass p-8 rounded-3xl border-t border-white/10">
                <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <Plus className="text-cyan-400" />
                  Track New Item
                </h2>
                <form onSubmit={handleAddProduct} className="flex flex-col gap-5">
                  <div>
                    <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block font-bold">Image URL (Optional)</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <ImageIcon size={16} className="text-gray-500 group-focus-within:text-cyan-400 transition-colors" />
                      </div>
                      <input 
                        type="url" 
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="https://example.com/product.jpg"
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 pl-10 focus:outline-none focus:ring-1 focus:ring-cyan-400/50 transition-all text-sm"
                      />
                    </div>
                    {imageUrl && (
                      <div className="mt-3 rounded-xl overflow-hidden h-32 border border-white/10 bg-black/40 relative group">
                        <img 
                          src={imageUrl} 
                          alt="Preview" 
                          className="w-full h-full object-contain p-2"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Invalid+Image+URL';
                          }}
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-[10px] font-bold text-white uppercase tracking-widest">Image Preview</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block font-bold">Product URL</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <LinkIcon size={16} className="text-gray-500 group-focus-within:text-cyan-400 transition-colors" />
                      </div>
                      <input 
                        type="url" 
                        required
                        value={newUrl}
                        onChange={(e) => setNewUrl(e.target.value)}
                        placeholder="Paste product link here..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 pl-10 focus:outline-none focus:ring-1 focus:ring-cyan-400/50 transition-all text-sm"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block font-bold">Store</label>
                      <select 
                        value={selectedStore}
                        onChange={(e) => setSelectedStore(e.target.value as Store)}
                        className="w-full bg-[#111] border border-white/10 rounded-xl p-3 focus:outline-none text-sm appearance-none cursor-pointer"
                      >
                        {Object.values(Store).map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block font-bold">Target ({CurrencySymbols[selectedCurrency]})</label>
                      <input 
                        type="number" 
                        value={targetPrice}
                        onChange={(e) => setTargetPrice(e.target.value)}
                        placeholder="Optional"
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 focus:outline-none text-sm"
                      />
                    </div>
                  </div>
                  <button 
                    disabled={loading}
                    className="mt-2 w-full bg-gradient-to-r from-cyan-500 to-blue-600 p-4 rounded-xl font-bold shadow-lg hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-white"
                  >
                    {loading ? 'Analyzing Product...' : 'Start Tracking'}
                  </button>
                </form>
              </div>

              <div className="glass p-6 rounded-3xl border border-white/5 flex items-start gap-4 text-sm text-gray-400">
                <Info className="text-cyan-400 shrink-0 mt-1" />
                <p>AuraTrack monitors your desired items using real-time local intelligence. Provide an image URL for the best tracking visuals.</p>
              </div>
            </div>

            {/* Right: Tracked List */}
            <div className="lg:col-span-8">
              <div className="flex justify-between items-end mb-6">
                <h2 className="text-2xl font-bold">Active Monitoring <span className="text-gray-500 text-lg ml-2">{products.length}</span></h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {products.length === 0 ? (
                  <div className="col-span-full py-24 text-center glass rounded-3xl border-dashed border-2 border-white/10">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-4 text-gray-800" />
                    <p className="text-gray-500 font-medium">No items in orbit.<br/>Enter a URL to begin monitoring price drops.</p>
                  </div>
                ) : (
                  products.map(product => {
                    const isDeal = product.currentPrice < product.previousPrice;
                    const isGoalMet = product.targetPrice > 0 && product.currentPrice <= product.targetPrice;
                    
                    return (
                      <div key={product.id} className="glass rounded-[2rem] overflow-hidden group hover:aura-shadow-cyan transition-all duration-700 border border-white/5 flex flex-col">
                        {/* Prominent Image Area */}
                        <div className="h-64 relative overflow-hidden bg-[#0a0a0a]">
                          <img 
                            src={product.image} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1000ms] ease-out opacity-90 group-hover:opacity-100" 
                            alt={product.name} 
                            loading="lazy"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1594322436404-5a0526db4d13?q=80&w=1000&auto=format&fit=crop';
                            }}
                          />
                          
                          {/* Badges Overlay */}
                          <div className="absolute top-5 right-5 flex flex-col gap-2 items-end">
                            <div className="glass px-3 py-1.5 rounded-full text-[10px] font-black text-cyan-400 uppercase tracking-widest border border-cyan-500/20 flex items-center gap-1.5">
                              <CheckCircle2 size={12} />
                              {product.store}
                            </div>
                            {isDeal && (
                              <div className="bg-red-500/90 text-white px-3 py-1.5 rounded-full text-[10px] font-black animate-pulse shadow-xl flex items-center gap-1 uppercase tracking-widest">
                                <ArrowDown size={12} />
                                Deal Active
                              </div>
                            )}
                          </div>

                          {/* Price Drop Percentage Overlay */}
                          {isDeal && (
                            <div className="absolute bottom-5 left-5 bg-red-600 text-white px-4 py-1.5 rounded-xl text-xs font-black shadow-2xl skew-x-[-12deg]">
                              -{Math.round(((product.previousPrice - product.currentPrice) / product.previousPrice) * 100)}% SAVING
                            </div>
                          )}
                        </div>

                        {/* Content Area */}
                        <div className="p-8 flex-grow flex flex-col">
                          <div className="mb-4">
                            <h3 className="font-bold text-xl mb-1 truncate text-white group-hover:text-cyan-400 transition-colors duration-500">
                              {product.name}
                            </h3>
                            <p className="text-[10px] text-gray-500 uppercase tracking-[0.2em]">
                              Tracked since {new Date(product.trackedAt).toLocaleDateString()}
                            </p>
                          </div>

                          <div className="flex items-end justify-between mt-auto">
                            <div>
                              <div className="flex flex-col">
                                <span className="text-3xl font-black text-white aura-text-glow leading-tight">
                                  {formatPrice(product.currentPrice)}
                                </span>
                                {isDeal && (
                                  <span className="text-sm text-gray-500 line-through font-medium">
                                    {formatPrice(product.previousPrice)}
                                  </span>
                                )}
                              </div>
                              
                              {product.targetPrice > 0 && (
                                <div className={`text-[10px] uppercase tracking-widest mt-3 font-bold flex items-center gap-2 ${isGoalMet ? 'text-green-400 animate-bounce' : 'text-gray-500'}`}>
                                  {isGoalMet ? 'Goal Achieved!' : `Target: ${formatPrice(product.targetPrice)}`}
                                </div>
                              )}
                            </div>

                            <div className="flex gap-2">
                               <a 
                                href={product.url} 
                                target="_blank" 
                                rel="noreferrer" 
                                title="Visit Store"
                                className="p-3 glass rounded-2xl hover:bg-cyan-500/10 text-gray-500 hover:text-cyan-400 transition-all border border-transparent hover:border-cyan-500/30"
                              >
                                <ExternalLink size={20} />
                              </a>
                              <button 
                                onClick={() => removeProduct(product.id)} 
                                title="Stop Tracking"
                                className="p-3 glass rounded-2xl hover:bg-red-500/10 text-gray-500 hover:text-red-500 transition-all border border-transparent hover:border-red-500/30"
                              >
                                <Trash2 size={20} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        ) : (
          <AuraCalendar 
            reminders={reminders} 
            onAddReminder={addReminder} 
            onRemoveReminder={removeReminder} 
          />
        )}
      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-white/5 text-center text-gray-600 text-[10px] uppercase tracking-[0.3em]">
        <p>© 2025 AuraTrack • Premium Digital Monitoring</p>
      </footer>
    </div>
  );
};

export default App;
