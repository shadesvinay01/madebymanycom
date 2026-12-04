import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, X, Clock, TrendingUp, ArrowRight, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SafeImage } from '../ui/SafeImage';
import { formatPrice } from '../../utils/format';

const POPULAR_SEARCHES = [
  'Clay Earrings',
  'Soy Candle',
  'Rainbow Tote',
  'Stoneware Mug',
  'Memory Journal',
  'Gift Hamper',
];

export const SearchDialog: React.FC = () => {
  const {
    isSearchOpen,
    closeSearch,
    products,
    creators,
    categories,
    recentSearches,
    addSearchHistory,
    clearSearchHistory,
    settings,
  } = useApp();

  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isSearchOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSearch();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isSearchOpen, closeSearch]);

  const q = query.trim().toLowerCase();

  const matchingProducts = useMemo(() => {
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.status === 'approved' &&
          (p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.creatorName.toLowerCase().includes(q) ||
            p.shortDescription.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [q, products]);

  const matchingCreators = useMemo(() => {
    if (!q) return [];
    return creators
      .filter(
        (c) =>
          c.status === 'approved' &&
          (c.name.toLowerCase().includes(q) ||
            c.shopName.toLowerCase().includes(q) ||
            c.speciality.toLowerCase().includes(q))
      )
      .slice(0, 3);
  }, [q, creators]);

  const matchingCategories = useMemo(() => {
    if (!q) return [];
    return categories.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 3);
  }, [q, categories]);

  if (!isSearchOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    addSearchHistory(query.trim());
    closeSearch();
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  const runQuickSearch = (term: string) => {
    setQuery(term);
    addSearchHistory(term);
    closeSearch();
    navigate(`/shop?q=${encodeURIComponent(term)}`);
  };

  const hasAnyResults =
    matchingProducts.length > 0 || matchingCreators.length > 0 || matchingCategories.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#28232A]/60 backdrop-blur-xs flex items-start justify-center p-4 sm:pt-16 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Search marketplace"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSearch();
      }}
    >
      <div className="w-full max-w-3xl bg-[#FFF9F3] rounded-2xl shadow-2xl border border-[#54264F]/15 overflow-hidden max-h-[85vh] flex flex-col">
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 px-5 py-4 border-b border-[#54264F]/10 bg-[#FAF1E6]/70"
        >
          <Search className="w-5 h-5 text-[#54264F] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search handmade products, creators, or craft categories..."
            className="flex-1 bg-transparent text-[#28232A] placeholder:text-[#5C535F] text-base focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="p-1.5 rounded-full text-[#5C535F] hover:bg-[#EEE5F5] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={closeSearch}
            className="text-xs font-medium text-[#5C535F] hover:text-[#54264F] px-2 py-1 cursor-pointer"
          >
            Esc
          </button>
        </form>

        <div className="overflow-y-auto p-6 space-y-6">
          {!q && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-[#783D72]">
                    <Clock className="w-3.5 h-3.5" />
                    Recent Searches
                  </span>
                  {recentSearches.length > 0 && (
                    <button
                      type="button"
                      onClick={clearSearchHistory}
                      className="text-xs text-[#5C535F] hover:text-[#54264F] cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {recentSearches.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => runQuickSearch(term)}
                        className="px-3 py-1.5 rounded-full bg-[#FAF1E6] hover:bg-[#EEE5F5] text-xs font-medium text-[#28232A] transition-colors cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#5C535F]">No recent searches yet.</p>
                )}
              </div>

              <div>
                <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-[#783D72] mb-3">
                  <TrendingUp className="w-3.5 h-3.5" />
                  Popular Searches
                </span>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => runQuickSearch(term)}
                      className="px-3 py-1.5 rounded-full bg-[#EEE5F5]/80 hover:bg-[#54264F] hover:text-[#FFF9F3] text-xs font-medium text-[#54264F] transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {q && hasAnyResults && (
            <div className="space-y-6">
              {matchingCategories.length > 0 && (
                <div>
                  <p className="text-xs uppercase tracking-wider font-semibold text-[#783D72] mb-2.5">
                    Categories
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {matchingCategories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/shop?category=${encodeURIComponent(cat.name)}`}
                        onClick={() => {
                          addSearchHistory(query);
                          closeSearch();
                        }}
                        className="px-3.5 py-1.5 rounded-full bg-[#FAF1E6] border border-[#54264F]/15 text-xs font-medium text-[#54264F] hover:bg-[#EEE5F5]"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {matchingCreators.length > 0 && (
                <div>
                  <p className="text-xs uppercase tracking-wider font-semibold text-[#783D72] mb-2.5">
                    Creators
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {matchingCreators.map((creator) => (
                      <Link
                        key={creator.id}
                        to={`/creators/${creator.slug}`}
                        onClick={() => {
                          addSearchHistory(query);
                          closeSearch();
                        }}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FAF1E6] hover:bg-[#EEE5F5]/70 transition-colors"
                      >
                        <SafeImage
                          src={creator.avatar}
                          alt={creator.shopName}
                          className="w-10 h-10 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#28232A] truncate">
                            {creator.shopName}
                          </p>
                          <p className="text-xs text-[#5C535F] truncate">{creator.speciality}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {matchingProducts.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <p className="text-xs uppercase tracking-wider font-semibold text-[#783D72]">
                      Creations
                    </p>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="text-xs font-medium text-[#54264F] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>See all results</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {matchingProducts.map((product) => (
                      <Link
                        key={product.id}
                        to={`/product/${product.slug}`}
                        onClick={() => {
                          addSearchHistory(query);
                          closeSearch();
                        }}
                        className="flex items-center justify-between gap-4 p-2.5 rounded-xl hover:bg-[#FAF1E6] transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <SafeImage
                            src={product.images[0]}
                            alt={product.name}
                            className="w-12 h-12 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#28232A] truncate">
                              {product.name}
                            </p>
                            <p className="text-xs text-[#5C535F] truncate">
                              By {product.creatorName} · {product.category}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-[#54264F] shrink-0">
                          {formatPrice(product.salePrice ?? product.price, settings.currencySymbol)}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {q && !hasAnyResults && (
            <div className="text-center py-8 space-y-3">
              <Sparkles className="w-7 h-7 text-[#783D72] mx-auto opacity-80" />
              <p className="font-serif text-xl text-[#28232A]">
                No matches for “{query}”
              </p>
              <p className="text-sm text-[#5C535F] max-w-md mx-auto">
                Try searching for a craft material or style such as stoneware, soy candle, clay
                earrings, or explore our curated collections.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {POPULAR_SEARCHES.slice(0, 4).map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => runQuickSearch(term)}
                    className="px-3.5 py-1.5 rounded-full bg-[#EEE5F5] text-xs font-medium text-[#54264F] cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
