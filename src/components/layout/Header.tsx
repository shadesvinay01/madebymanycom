import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  Store,
  ShieldCheck,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../ui/BrandLogo';
import { SafeImage } from '../ui/SafeImage';
import { cn } from '../../utils/format';

export const Header: React.FC = () => {
  const {
    categories,
    collections,
    settings,
    currentUser,
    loginQuickRole,
    logoutDemoUser,
    cartCount,
    wishlist,
    openCartDrawer,
    openSearch,
    notifications,
  } = useApp();

  const navigate = useNavigate();
  const [isMegaOpen, setIsMegaOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileCatsOpen, setIsMobileCatsOpen] = useState(false);

  const megaRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setIsMegaOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setIsAccountOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMegaOpen(false);
        setIsAccountOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'text-sm font-medium transition-colors py-1 relative whitespace-nowrap',
      isActive ? 'text-[#54264F]' : 'text-[#28232A] hover:text-[#783D72]'
    );

  return (
    <header className="sticky top-0 z-40 bg-[#FFF9F3]/95 backdrop-blur-md border-b border-[#54264F]/10">
      {/* Subtle 2px pride accent thread at top */}
      <div className="h-[2.5px] w-full pride-thread" aria-hidden="true" />

      {/* Top Announcement Bar */}
      <div className="bg-[#54264F] text-[#FFF9F3] px-4 py-2 text-center text-xs sm:text-[13px] tracking-wide">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
          <Sparkles className="w-3.5 h-3.5 text-[#F5DDE6] shrink-0" aria-hidden="true" />
          <span>{settings.announcementText}</span>
          <span className="hidden md:inline-block text-[#EEE5F5]/75">·</span>
          <Link
            to="/our-impact"
            className="hidden md:inline-block underline underline-offset-4 text-[#F5DDE6] hover:text-white transition-colors"
          >
            Prototype Showcase
          </Link>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-[72px] gap-4">
          {/* Mobile menu toggle + Logo */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-full text-[#28232A] hover:bg-[#EEE5F5] cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <BrandLogo />
          </div>

          {/* Desktop Center Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6 xl:gap-7">
            <NavLink to="/shop" className={navLinkClass}>
              Shop
            </NavLink>

            {/* Mega Menu Trigger */}
            <div ref={megaRef} className="relative">
              <button
                type="button"
                onClick={() => setIsMegaOpen((prev) => !prev)}
                aria-expanded={isMegaOpen}
                className={cn(
                  'inline-flex items-center gap-1 text-sm font-medium py-1 transition-colors cursor-pointer whitespace-nowrap',
                  isMegaOpen ? 'text-[#54264F]' : 'text-[#28232A] hover:text-[#783D72]'
                )}
              >
                <span>Categories</span>
                <ChevronDown
                  className={cn('w-4 h-4 transition-transform duration-200', isMegaOpen && 'rotate-180')}
                />
              </button>

              {isMegaOpen && (
                <div className="fixed left-0 right-0 top-[calc(100%+1px)] bg-[#FFF9F3] border-b border-[#54264F]/15 shadow-2xl z-50 animate-fade-in">
                  <div className="max-w-7xl mx-auto px-8 py-8 grid grid-cols-12 gap-8">
                    <div className="col-span-8">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-serif text-lg text-[#54264F]">Shop by Craft Category</h3>
                        <Link
                          to="/shop"
                          onClick={() => setIsMegaOpen(false)}
                          className="text-xs font-medium text-[#783D72] hover:underline"
                        >
                          View all 24 creations →
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {categories.map((cat) => (
                          <Link
                            key={cat.id}
                            to={`/shop?category=${encodeURIComponent(cat.name)}`}
                            onClick={() => setIsMegaOpen(false)}
                            className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#FAF1E6] transition-colors group"
                          >
                            <SafeImage
                              src={cat.image}
                              alt={cat.name}
                              className="w-12 h-12 rounded-lg object-cover shrink-0 border border-[#54264F]/10"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#28232A] group-hover:text-[#54264F] truncate">
                                {cat.name}
                              </p>
                              <p className="text-xs text-[#5C535F] truncate">{cat.itemCountLabel}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="col-span-4 bg-[#FAF1E6] rounded-2xl p-6 border border-[#54264F]/10">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#783D72] font-semibold mb-3">
                        Curated Edits
                      </p>
                      <div className="space-y-2.5">
                        {collections.slice(0, 6).map((col) => (
                          <Link
                            key={col.id}
                            to={`/collections/${col.slug}`}
                            onClick={() => setIsMegaOpen(false)}
                            className="block text-sm text-[#28232A] hover:text-[#54264F] hover:translate-x-1 transition-all"
                          >
                            {col.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <NavLink to="/creators" className={navLinkClass}>
              Meet Our Creators
            </NavLink>
            <NavLink to="/our-story" className={navLinkClass}>
              Our Story
            </NavLink>
            <NavLink to="/our-impact" className={navLinkClass}>
              Our Impact
            </NavLink>
            <NavLink
              to="/become-a-creator"
              className={({ isActive }) =>
                cn(
                  'text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap',
                  isActive
                    ? 'bg-[#54264F] text-[#FFF9F3]'
                    : 'bg-[#EEE5F5] text-[#54264F] hover:bg-[#54264F] hover:text-[#FFF9F3]'
                )
              }
            >
              Become a Creator
            </NavLink>
          </nav>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Search */}
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search marketplace"
              className="p-2.5 rounded-full text-[#28232A] hover:bg-[#EEE5F5] hover:text-[#54264F] transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Account Dropdown */}
            <div ref={accountRef} className="relative">
              <button
                type="button"
                onClick={() => setIsAccountOpen((prev) => !prev)}
                aria-expanded={isAccountOpen}
                aria-label="Account menu"
                className="relative flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 rounded-full text-[#28232A] hover:bg-[#EEE5F5] hover:text-[#54264F] transition-colors cursor-pointer"
              >
                <User className="w-5 h-5" />
                {currentUser && (
                  <span className="hidden xl:inline-block text-xs font-medium max-w-[96px] truncate">
                    {currentUser.fullName.split(' ')[0]}
                  </span>
                )}
                {unreadCount > 0 && currentUser && (
                  <span
                    className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#783D72]"
                    aria-hidden="true"
                  />
                )}
              </button>

              {isAccountOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/15 shadow-xl p-3 z-50 animate-fade-in">
                  {currentUser ? (
                    <div className="px-3 py-2.5 mb-2 rounded-xl bg-[#FAF1E6] border border-[#54264F]/10">
                      <p className="text-xs uppercase tracking-wider text-[#783D72] font-semibold">
                        Demo {currentUser.role} session
                      </p>
                      <p className="text-sm font-medium text-[#28232A] truncate mt-0.5">
                        {currentUser.fullName}
                      </p>
                      <p className="text-xs text-[#5C535F] truncate">{currentUser.email}</p>
                    </div>
                  ) : (
                    <div className="px-3 py-2.5 mb-2 rounded-xl bg-[#FAF1E6]">
                      <p className="text-sm font-medium text-[#28232A]">Welcome, Guest</p>
                      <p className="text-xs text-[#5C535F]">Sign in or try a labelled demo role.</p>
                    </div>
                  )}

                  <div className="space-y-1">
                    {currentUser ? (
                      <>
                        <Link
                          to="/account"
                          onClick={() => setIsAccountOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm hover:bg-[#EEE5F5]/70 transition-colors"
                        >
                          <User className="w-4 h-4 text-[#54264F]" />
                          <span>My Account & Orders</span>
                        </Link>
                        <Link
                          to="/creator-dashboard"
                          onClick={() => setIsAccountOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm hover:bg-[#EEE5F5]/70 transition-colors"
                        >
                          <Store className="w-4 h-4 text-[#54264F]" />
                          <span>Creator Studio Dashboard</span>
                        </Link>
                        <Link
                          to="/admin"
                          onClick={() => setIsAccountOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm hover:bg-[#EEE5F5]/70 transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#54264F]" />
                          <span>Admin Demo Console</span>
                        </Link>
                      </>
                    ) : (
                      <Link
                        to="/login"
                        onClick={() => setIsAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[#54264F] hover:bg-[#EEE5F5]/70 transition-colors"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Sign In / Register (Demo)</span>
                      </Link>
                    )}
                  </div>

                  {/* Quick role switcher for client presentations */}
                  <div className="mt-3 pt-3 border-t border-[#54264F]/10">
                    <p className="px-3 text-[11px] uppercase tracking-wider text-[#5C535F] font-semibold mb-1.5">
                      Switch Demo Perspective
                    </p>
                    <div className="grid grid-cols-3 gap-1.5 px-1">
                      {(['customer', 'creator', 'admin'] as const).map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => {
                            loginQuickRole(role);
                            setIsAccountOpen(false);
                            if (role === 'creator') navigate('/creator-dashboard');
                            if (role === 'admin') navigate('/admin');
                            if (role === 'customer') navigate('/account');
                          }}
                          className={cn(
                            'px-2 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer',
                            currentUser?.role === role
                              ? 'bg-[#54264F] text-[#FFF9F3]'
                              : 'bg-[#FAF1E6] text-[#28232A] hover:bg-[#EEE5F5]'
                          )}
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>

                  {currentUser && (
                    <button
                      type="button"
                      onClick={() => {
                        logoutDemoUser();
                        setIsAccountOpen(false);
                      }}
                      className="mt-2 w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-[#9E2A45] hover:bg-[#F5DDE6]/50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlist.length} items)`}
              className="relative p-2.5 rounded-full text-[#28232A] hover:bg-[#EEE5F5] hover:text-[#54264F] transition-colors"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#783D72] text-[#FFF9F3] text-[10px] font-semibold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Shopping Bag */}
            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative inline-flex items-center gap-2 px-3 py-2 rounded-full bg-[#54264F] text-[#FFF9F3] hover:bg-[#783D72] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-xs font-semibold">{cartCount}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#28232A]/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsMobileMenuOpen(false);
          }}
        >
          <div className="w-[86%] max-w-sm h-full bg-[#FFF9F3] shadow-2xl flex flex-col overflow-y-auto animate-fade-in">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#54264F]/10">
              <BrandLogo onClick={() => setIsMobileMenuOpen(false)} />
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close mobile menu"
                className="p-2 rounded-full hover:bg-[#EEE5F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-1 flex-1">
              <Link
                to="/shop"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-3 rounded-xl font-medium text-[#28232A] hover:bg-[#FAF1E6]"
              >
                Shop All Creations
              </Link>

              <div>
                <button
                  type="button"
                  onClick={() => setIsMobileCatsOpen((p) => !p)}
                  className="w-full flex items-center justify-between px-3 py-3 rounded-xl font-medium text-[#28232A] hover:bg-[#FAF1E6] cursor-pointer"
                >
                  <span>Categories</span>
                  <ChevronDown className={cn('w-4 h-4 transition-transform', isMobileCatsOpen && 'rotate-180')} />
                </button>
                {isMobileCatsOpen && (
                  <div className="pl-4 pr-2 py-1 space-y-1">
                    {categories.map((c) => (
                      <Link
                        key={c.id}
                        to={`/shop?category=${encodeURIComponent(c.name)}`}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block px-3 py-2 rounded-lg text-sm text-[#5C535F] hover:text-[#54264F] hover:bg-[#FAF1E6]"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                to="/creators"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-3 rounded-xl font-medium text-[#28232A] hover:bg-[#FAF1E6]"
              >
                Meet Our Creators
              </Link>
              <Link
                to="/our-story"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-3 rounded-xl font-medium text-[#28232A] hover:bg-[#FAF1E6]"
              >
                Our Story
              </Link>
              <Link
                to="/our-impact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-3 rounded-xl font-medium text-[#28232A] hover:bg-[#FAF1E6]"
              >
                Our Impact
              </Link>
              <Link
                to="/become-a-creator"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-3 rounded-xl font-medium text-[#54264F] bg-[#EEE5F5]/70"
              >
                Become a Creator
              </Link>

              <div className="pt-4 mt-4 border-t border-[#54264F]/10 space-y-1">
                <Link
                  to="/account"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm text-[#28232A] hover:bg-[#FAF1E6]"
                >
                  My Account & Orders
                </Link>
                <Link
                  to="/wishlist"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm text-[#28232A] hover:bg-[#FAF1E6]"
                >
                  Wishlist ({wishlist.length})
                </Link>
                <Link
                  to="/creator-dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm text-[#28232A] hover:bg-[#FAF1E6]"
                >
                  Creator Demo Studio
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm text-[#28232A] hover:bg-[#FAF1E6]"
                >
                  Admin Demo Console
                </Link>
              </div>
            </div>

            <div className="p-5 bg-[#FAF1E6] border-t border-[#54264F]/10">
              <p className="text-xs text-[#5C535F] mb-2">
                {currentUser ? `Signed in as ${currentUser.fullName}` : 'Browsing as Guest'}
              </p>
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    logoutDemoUser();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 rounded-full border border-[#54264F] text-[#54264F] text-xs font-medium cursor-pointer"
                >
                  Sign Out
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block text-center w-full py-2.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-medium"
                >
                  Sign In / Register (Demo)
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
