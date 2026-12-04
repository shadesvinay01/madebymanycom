import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { SearchDialog } from '../search/SearchDialog';
import { CartDrawer } from '../cart/CartDrawer';

export const StorefrontLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9F3] text-[#28232A]">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <SearchDialog />
      <CartDrawer />

      {showBackTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-5 left-5 z-30 p-3 rounded-full bg-[#54264F] text-[#FFF9F3] shadow-lg hover:bg-[#783D72] transition-all cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
