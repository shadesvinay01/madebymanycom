import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X, Search, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProductGrid } from '../components/products/ProductGrid';
import { EmptyState } from '../components/ui/EmptyState';
import type { ProductBadge } from '../types';

const PAGE_SIZE = 12;

export const ShopPage: React.FC = () => {
  const { products, categories, creators, recentlyViewed } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'All';
  const initialCreator = searchParams.get('creator') || 'All';
  const initialQuery = searchParams.get('q') || '';
  const initialCollection = searchParams.get('collection') || 'All';

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedCreator, setSelectedCreator] = useState(initialCreator);
  const [selectedCollection, setSelectedCollection] = useState(initialCollection);
  const [selectedBadge, setSelectedBadge] = useState<ProductBadge | 'All'>('All');
  const [maxPrice, setMaxPrice] = useState<number>(3000);
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'price-asc' | 'price-desc' | 'rating'>('popular');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query params when navigated from header mega-menu or search dialog
  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'All');
    setSelectedCreator(searchParams.get('creator') || 'All');
    setQuery(searchParams.get('q') || '');
    setSelectedCollection(searchParams.get('collection') || 'All');
    setVisibleCount(PAGE_SIZE);
  }, [searchParams]);

  const approvedProducts = useMemo(
    () => products.filter((p) => p.status === 'approved'),
    [products]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = approvedProducts.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedCreator !== 'All' && p.creatorId !== selectedCreator) return false;
      if (selectedCollection !== 'All' && !p.collections.includes(selectedCollection)) return false;
      if (selectedBadge !== 'All' && p.badge !== selectedBadge) return false;
      const effectivePrice = p.salePrice ?? p.price;
      if (effectivePrice > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.creatorName} ${p.shortDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'popular') {
      list = [...list].sort((a, b) => b.salesCount - a.salesCount);
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } else if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price));
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price));
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [
    approvedProducts,
    query,
    selectedCategory,
    selectedCreator,
    selectedCollection,
    selectedBadge,
    maxPrice,
    minRating,
    inStockOnly,
    sortBy,
  ]);

  const clearFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedCreator('All');
    setSelectedCollection('All');
    setSelectedBadge('All');
    setMaxPrice(3000);
    setMinRating(0);
    setInStockOnly(false);
    setSearchParams({});
  };

  const activeFilters: Array<{ label: string; onRemove: () => void }> = [];
  if (query.trim()) activeFilters.push({ label: `Search: "${query.trim()}"`, onRemove: () => setQuery('') });
  if (selectedCategory !== 'All')
    activeFilters.push({
      label: `Category: ${selectedCategory}`,
      onRemove: () => setSelectedCategory('All'),
    });
  if (selectedCreator !== 'All') {
    const cName = creators.find((c) => c.id === selectedCreator)?.shopName || selectedCreator;
    activeFilters.push({ label: `Creator: ${cName}`, onRemove: () => setSelectedCreator('All') });
  }
  if (selectedBadge !== 'All')
    activeFilters.push({ label: `Type: ${selectedBadge}`, onRemove: () => setSelectedBadge('All') });
  if (maxPrice < 3000)
    activeFilters.push({ label: `Under ₹${maxPrice}`, onRemove: () => setMaxPrice(3000) });
  if (minRating > 0)
    activeFilters.push({ label: `${minRating}+ Stars`, onRemove: () => setMinRating(0) });
  if (inStockOnly)
    activeFilters.push({ label: 'In Stock Only', onRemove: () => setInStockOnly(false) });

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => approvedProducts.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, approvedProducts]
  );

  const renderFilterControls = () => (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h3 className="text-xs uppercase tracking-widest text-[#783D72] font-semibold mb-3">
          Category
        </h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-[#54264F] text-[#FFF9F3] font-medium'
                : 'text-[#28232A] hover:bg-[#FAF1E6]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer ${
                selectedCategory === cat.name
                  ? 'bg-[#54264F] text-[#FFF9F3] font-medium'
                  : 'text-[#28232A] hover:bg-[#FAF1E6]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Ceiling */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs uppercase tracking-widest text-[#783D72] font-semibold">
            Max Price
          </h3>
          <span className="text-xs font-semibold text-[#54264F]">₹{maxPrice.toLocaleString('en-IN')}</span>
        </div>
        <input
          type="range"
          min={400}
          max={3000}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum price"
          className="w-full accent-[#54264F]"
        />
        <div className="flex justify-between text-[11px] text-[#5C535F] mt-1">
          <span>₹400</span>
          <span>₹3,000+</span>
        </div>
      </div>

      {/* Creator Filter */}
      <div>
        <h3 className="text-xs uppercase tracking-widest text-[#783D72] font-semibold mb-2">
          Creator Studio
        </h3>
        <select
          value={selectedCreator}
          onChange={(e) => setSelectedCreator(e.target.value)}
          aria-label="Filter by creator"
          className="w-full px-3 py-2 rounded-xl bg-[#FFF9F3] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
        >
          <option value="All">All Independent Studios</option>
          {creators
            .filter((c) => c.status === 'approved')
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.shopName}
              </option>
            ))}
        </select>
      </div>

      {/* Product Type / Badge */}
      <div>
        <h3 className="text-xs uppercase tracking-widest text-[#783D72] font-semibold mb-2">
          Edition Type
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Handmade', 'Best Seller', 'New Arrival', 'Pride Edit', 'Small Batch'] as const).map(
            (b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBadge(b)}
                className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                  selectedBadge === b
                    ? 'bg-[#54264F] text-[#FFF9F3]'
                    : 'bg-[#FAF1E6] text-[#28232A] hover:bg-[#EEE5F5]'
                }`}
              >
                {b}
              </button>
            )
          )}
        </div>
      </div>

      {/* Rating */}
      <div>
        <h3 className="text-xs uppercase tracking-widest text-[#783D72] font-semibold mb-2">
          Minimum Rating
        </h3>
        <div className="flex gap-2">
          {[0, 4, 4.8].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setMinRating(r)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                minRating === r
                  ? 'bg-[#54264F] text-[#FFF9F3]'
                  : 'bg-[#FAF1E6] text-[#28232A] hover:bg-[#EEE5F5]'
              }`}
            >
              {r === 0 ? 'Any' : `${r}★+`}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <label className="flex items-center gap-2.5 text-sm text-[#28232A] cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="rounded accent-[#54264F] w-4 h-4"
        />
        <span>In Stock Only</span>
      </label>

      {activeFilters.length > 0 && (
        <button
          type="button"
          onClick={clearFilters}
          className="w-full py-2.5 rounded-full border border-[#54264F]/30 text-xs font-semibold text-[#54264F] hover:bg-[#EEE5F5] cursor-pointer"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#5C535F] mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-[#54264F]">
          Home
        </Link>
        <span>/</span>
        <span className="text-[#54264F] font-medium">Shop Catalogue</span>
      </nav>

      {/* Title & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#54264F]/10">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#28232A]">
            {selectedCategory !== 'All' ? selectedCategory : 'Shop Handmade Creations'}
          </h1>
          <p className="text-sm text-[#5C535F] mt-1.5">
            Showing {filtered.length} handcrafted {filtered.length === 1 ? 'creation' : 'creations'}{' '}
            by independent studios.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#5C535F] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter products..."
              aria-label="Filter products by keyword"
              className="w-full pl-9 pr-8 py-2.5 rounded-full bg-[#FAF1E6] border border-[#54264F]/15 text-sm focus:border-[#54264F] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear filter search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C535F] hover:text-[#54264F] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-4 py-2.5 rounded-full bg-[#FAF1E6] border border-[#54264F]/15 text-sm font-medium text-[#28232A] focus:outline-none focus:border-[#54264F]"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Sort: Best Rated</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#EEE5F5] text-[#54264F] text-sm font-medium cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 py-4">
          <span className="text-xs text-[#5C535F]">Active filters:</span>
          {activeFilters.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={f.onRemove}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEE5F5] text-[#54264F] text-xs font-medium hover:bg-[#F5DDE6] cursor-pointer"
            >
              <span>{f.label}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs text-[#783D72] hover:underline ml-2 cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main Grid + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 p-6 rounded-2xl bg-[#FAF1E6]/60 border border-[#54264F]/10">
            {renderFilterControls()}
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-8">
          {filtered.length > 0 ? (
            <>
              <ProductGrid
                products={filtered.slice(0, visibleCount)}
                columnsClass="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
              />
              {visibleCount < filtered.length && (
                <div className="text-center pt-4">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="px-8 py-3 rounded-full border border-[#54264F] text-[#54264F] text-sm font-medium hover:bg-[#54264F] hover:text-[#FFF9F3] transition-colors cursor-pointer"
                  >
                    Load More ({filtered.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={Sparkles}
              title="No matching handmade creations"
              description="Try clearing a filter or searching for ceramics, candles, journals, or Pride edits."
              actionLabel="Reset All Filters"
              onAction={clearFilters}
            />
          )}
        </div>
      </div>

      {/* Recently Viewed Strip */}
      {recentProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#54264F]/10">
          <h2 className="font-serif text-2xl text-[#28232A] mb-6">Recently Viewed</h2>
          <ProductGrid products={recentProducts} />
        </section>
      )}

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#28232A]/60 backdrop-blur-xs flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileFiltersOpen(false);
          }}
        >
          <div className="w-[86%] max-w-sm bg-[#FFF9F3] h-full p-6 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#54264F]/10">
              <h2 className="font-serif text-xl text-[#28232A]">Filter Catalogue</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-2 rounded-full hover:bg-[#EEE5F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderFilterControls()}
          </div>
        </div>
      )}
    </div>
  );
};
