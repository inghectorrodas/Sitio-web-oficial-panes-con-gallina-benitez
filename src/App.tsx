import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { BentoGridHome } from './components/BentoGridHome';
import { MenuSection } from './components/MenuSection';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { SocialSection } from './components/SocialSection';
import { OrderCartModal } from './components/OrderCartModal';
import { ImageManagerModal } from './components/ImageManagerModal';
import { Footer } from './components/Footer';
import { MenuItem, CartItem } from './types';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const TAB_TO_PATH: Record<string, string> = {
  home: '/',
  menu: '/menu',
  social: '/redes',
  nosotros: '/nosotros',
  contacto: '/contacto',
};

function parseRoute(pathname: string): { tab: string; openCart: boolean } {
  const clean = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  if (clean === '/carrito' || clean === '/pedido') {
    return { tab: 'menu', openCart: true };
  }
  if (clean === '/menu') return { tab: 'menu', openCart: false };
  if (clean === '/redes' || clean === '/social') return { tab: 'social', openCart: false };
  if (clean === '/nosotros') return { tab: 'nosotros', openCart: false };
  if (clean === '/contacto') return { tab: 'contacto', openCart: false };
  return { tab: 'home', openCart: false };
}

function trackVirtualPageView(path: string, title: string) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_title: title,
      page_path: path,
      page_location: `${window.location.origin}${path}`,
    });
  }
}

export default function App() {
  const initialRoute =
    typeof window !== 'undefined'
      ? parseRoute(window.location.pathname)
      : { tab: 'home', openCart: false };

  const [activeTab, setActiveTab] = useState<string>(initialRoute.tab);
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem('pcgb_cart_items');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartModalOpen, setCartModalOpen] = useState<boolean>(initialRoute.openCart);
  const [imageModalOpen, setImageModalOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem('pcgb_cart_items', JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRoute(window.location.pathname);
      setActiveTab(parsed.tab);
      setCartModalOpen(parsed.openCart);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectTab = useCallback((tab: string) => {
    setActiveTab(tab);
    setCartModalOpen(false);
    const nextPath = TAB_TO_PATH[tab] || '/';
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({ tab }, '', nextPath);
      trackVirtualPageView(nextPath, `Panes con Gallina Benítez - ${tab}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenCart = useCallback(() => {
    setCartModalOpen(true);
    if (typeof window !== 'undefined') {
      const currentClean = window.location.pathname.replace(/\/+$/, '').toLowerCase();
      if (currentClean !== '/carrito') {
        window.history.pushState({ cart: true, tab: activeTab }, '', '/carrito');
        trackVirtualPageView('/carrito', 'Carrito de la compra - Panes con Gallina Benítez');
      }
    }
  }, [activeTab]);

  const handleCloseCart = useCallback(() => {
    setCartModalOpen(false);
    const fallbackPath = TAB_TO_PATH[activeTab] || '/';
    if (typeof window !== 'undefined') {
      const currentClean = window.location.pathname.replace(/\/+$/, '').toLowerCase();
      if (currentClean === '/carrito' || currentClean === '/pedido') {
        window.history.pushState({ tab: activeTab }, '', fallbackPath);
        trackVirtualPageView(fallbackPath, `Panes con Gallina Benítez - ${activeTab}`);
      }
    }
  }, [activeTab]);

  const handleAddToCart = (item: MenuItem, notes?: string) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex((ci) => ci.menuItem.id === item.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        if (notes) updated[existingIndex].notes = notes;
        return updated;
      } else {
        return [...prev, { menuItem: item, quantity: 1, notes }];
      }
    });

    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'add_to_cart', {
        currency: 'USD',
        value: item.price,
        items: [{ item_id: item.id, item_name: item.name, price: item.price, quantity: 1 }],
      });
    }
  };

  const handleUpdateQuantity = (itemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((ci) => {
          if (ci.menuItem.id === itemId) {
            const newQty = ci.quantity + delta;
            return newQty > 0 ? { ...ci, quantity: newQty } : null;
          }
          return ci;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setCartItems((prev) => prev.filter((ci) => ci.menuItem.id !== itemId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-black text-white font-sans flex flex-col selection:bg-orange-600 selection:text-black">
      {/* Sticky Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={handleSelectTab}
        cartCount={totalCartCount}
        onOpenCart={handleOpenCart}
        onOpenImageManager={() => setImageModalOpen(true)}
      />

      {/* Main Content Render */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <BentoGridHome
            onSelectTab={handleSelectTab}
            onAddToCart={handleAddToCart}
            onOpenImageManager={() => setImageModalOpen(true)}
          />
        )}

        {activeTab === 'menu' && (
          <MenuSection
            onAddToCart={handleAddToCart}
            cartCount={totalCartCount}
            onOpenCart={handleOpenCart}
          />
        )}

        {activeTab === 'nosotros' && <AboutSection />}

        {activeTab === 'social' && <SocialSection />}

        {activeTab === 'contacto' && <ContactSection />}
      </main>

      {/* Cart Drawer / Modal */}
      <OrderCartModal
        isOpen={cartModalOpen}
        onClose={handleCloseCart}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Image Manager Modal */}
      <ImageManagerModal
        isOpen={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
      />

      {/* Footer */}
      <Footer onSelectTab={handleSelectTab} onOpenImageManager={() => setImageModalOpen(true)} />
    </div>
  );
}
