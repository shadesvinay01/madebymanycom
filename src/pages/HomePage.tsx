import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  HeartHandshake,
  Leaf,
  Star,
  CheckCircle2,
  Award,
  Quote,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/ui/SafeImage';
import { CategoryCard } from '../components/products/CategoryCard';
import { ProductGrid } from '../components/products/ProductGrid';
import { CreatorCard } from '../components/creators/CreatorCard';

export const HomePage: React.FC = () => {
  const {
    settings,
    categories,
    collections,
    products,
    creators,
    reviews,
    subscribeNewsletter,
  } = useApp();

  const [featuredFilter, setFeaturedFilter] = useState<'all' | 'Best Seller' | 'New Arrival' | 'Pride Edit'>('all');
  const [featuredSort, setFeaturedSort] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterFeedback, setNewsletterFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const featuredProducts = useMemo(() => {
    const approved = products.filter((p) => p.status === 'approved');
    let list =
      featuredFilter === 'all'
        ? approved.filter((p) => p.isFeatured)
        : approved.filter((p) => p.badge === featuredFilter);

    if (list.length === 0) list = approved.slice(0, 8);

    if (featuredSort === 'price-asc') {
      list = [...list].sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price));
    } else if (featuredSort === 'price-desc') {
      list = [...list].sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price));
    } else if (featuredSort === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }

    return list.slice(0, 8);
  }, [products, featuredFilter, featuredSort]);

  const spotlightCreators = useMemo(
    () => creators.filter((c) => c.status === 'approved' && c.isHighlighted).slice(0, 4),
    [creators]
  );

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(newsletterEmail);
    setNewsletterFeedback({
      type: res.ok ? 'success' : 'error',
      message: res.message,
    });
    if (res.ok) setNewsletterEmail('');
  };

  return (
    <div>
      {/* SECTION A: HERO EXPERIENCE */}
      <section className="relative overflow-hidden bg-[#FFF9F3] border-b border-[#54264F]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6 animate-fade-in">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEE5F5] text-[#54264F] text-xs font-medium tracking-wide">
                <span className="w-2 h-2 rounded-full pride-thread" aria-hidden="true" />
                <span>Every Creation Has a Story. Every Creator Deserves a Stage.</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.65rem] leading-[1.08] text-[#28232A]">
                {settings.heroHeadline}
              </h1>

              <p className="text-base sm:text-lg text-[#5C535F] leading-relaxed max-w-xl">
                {settings.heroSubheading}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-medium hover:bg-[#783D72] transition-all shadow-sm hover:shadow-md"
                >
                  <span>Explore the Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/creators"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#54264F]/30 text-[#54264F] text-sm font-medium hover:bg-[#EEE5F5]/70 transition-colors"
                >
                  <span>Meet the Makers</span>
                </Link>
              </div>

              {/* Supporting Labels */}
              <div className="pt-6 border-t border-[#54264F]/10 flex flex-wrap gap-x-7 gap-y-3 text-xs sm:text-sm text-[#5C535F]">
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#783D72]" />
                  <span>Handmade with care</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <HeartHandshake className="w-4 h-4 text-[#783D72]" />
                  <span>Independent creators</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#783D72]" />
                  <span>Stories worth sharing</span>
                </span>
              </div>
            </div>

            {/* Immersive Editorial Hero Photo */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden aspect-[4/3] shadow-xl border border-[#54264F]/10 bg-[#FAF1E6]">
                <SafeImage
                  src="/images/hero-studio.jpg"
                  alt="Independent artisans working together at a sunlit craft studio table"
                  loading="eager"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#28232A]/40 via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>

              {/* Floating Editorial Caption Card */}
              <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-6 sm:max-w-xs bg-[#FFF9F3]/95 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-[#54264F]/10">
                <p className="text-[11px] uppercase tracking-widest text-[#783D72] font-semibold">
                  Shop Handmade · Empower Creators
                </p>
                <p className="font-serif text-sm text-[#28232A] mt-1">
                  Thoughtful small-batch ceramics, textiles, and keepsakes crafted directly by women
                  entrepreneurs &amp; homemakers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B: SHOP BY CATEGORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold mb-2">
              Curated Craft Worlds
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#28232A]">Shop by Category</h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#54264F] hover:text-[#783D72]"
          >
            <span>Browse Full Catalogue</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      {/* SECTION C: FEATURED CREATIONS */}
      <section className="bg-[#FAF1E6]/70 border-y border-[#54264F]/10 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold mb-2">
                Featured Creations
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#28232A]">
                Little Things. Big Stories.
              </h2>
            </div>

            {/* Interactive Filter & Sort Bar */}
            <div className="flex flex-wrap items-center gap-2.5">
              {(['all', 'Best Seller', 'New Arrival', 'Pride Edit'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFeaturedFilter(tab)}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    featuredFilter === tab
                      ? 'bg-[#54264F] text-[#FFF9F3]'
                      : 'bg-[#FFF9F3] text-[#28232A] border border-[#54264F]/15 hover:border-[#54264F]'
                  }`}
                >
                  {tab === 'all' ? 'All Featured' : tab}
                </button>
              ))}

              <select
                aria-label="Sort featured creations"
                value={featuredSort}
                onChange={(e) => setFeaturedSort(e.target.value as typeof featuredSort)}
                className="px-3.5 py-2 rounded-full bg-[#FFF9F3] border border-[#54264F]/15 text-xs font-medium text-[#28232A] focus:outline-none focus:border-[#54264F]"
              >
                <option value="featured">Sort: Curated</option>
                <option value="rating">Sort: Best Rated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <ProductGrid products={featuredProducts} />

          <div className="mt-12 text-center">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#54264F] text-[#54264F] text-sm font-medium hover:bg-[#54264F] hover:text-[#FFF9F3] transition-colors"
            >
              <span>View All 24 Demo Creations</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION D: MEET THE MAKERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold mb-2">
              Independent Studios (Fictional Demo Profiles)
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#28232A]">
              Behind Every Creation Is a Creator.
            </h2>
          </div>
          <Link
            to="/creators"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#54264F] hover:text-[#783D72]"
          >
            <span>Meet All 8 Demo Makers</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {spotlightCreators.map((creator) => (
            <CreatorCard key={creator.id} creator={creator} />
          ))}
        </div>
      </section>

      {/* SECTION E: THE STORY BEHIND THE PURCHASE */}
      <section className="bg-[#EEE5F5]/55 border-y border-[#54264F]/10 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden aspect-[4/5] shadow-lg border border-[#54264F]/10 bg-[#FAF1E6]">
                <SafeImage
                  src="/images/story-craft.jpg"
                  alt="Artisan hands painting delicate botanical motifs on handmade ceramics"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold mb-2">
                  The Story Behind the Purchase
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#28232A] leading-tight">
                  More Than Shopping. A Little More Meaning.
                </h2>
              </div>

              <p className="text-base text-[#5C535F] leading-relaxed">
                When you choose a piece on MADE BY MANY, your purchase travels straight to an
                independent creator’s bench—sustaining flexible livelihoods, uplifting women
                entrepreneurs and home-based artisans, and preserving slow craft traditions away
                from mass production.
              </p>

              {/* Sample Demonstration Metrics */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                {[
                  {
                    value: '140+',
                    label: 'Independent creators supported',
                    sub: 'Sample demo metric',
                  },
                  {
                    value: '3,800+',
                    label: 'Products made by hand',
                    sub: 'Sample demo metric',
                  },
                  {
                    value: '85%',
                    label: 'Local creative businesses led by women & home-based makers',
                    sub: 'Sample demo metric',
                  },
                  {
                    value: '100%',
                    label: 'Sustainable & small-batch craft focus',
                    sub: 'Sample demo metric',
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="p-5 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10"
                  >
                    <p className="font-serif text-2xl sm:text-3xl text-[#54264F]">{stat.value}</p>
                    <p className="text-sm font-medium text-[#28232A] mt-1">{stat.label}</p>
                    <p className="text-[11px] text-[#783D72] mt-1">{stat.sub}</p>
                  </div>
                ))}
              </div>

              <p className="text-xs text-[#5C535F] italic">
                *Figures above are sample demonstration metrics for prototype presentation until
                verified marketplace data is connected.
              </p>

              <div className="pt-1 flex flex-wrap gap-3">
                <Link
                  to="/our-impact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-medium hover:bg-[#783D72] transition-colors"
                >
                  <Leaf className="w-4 h-4" />
                  <span>Explore Our Impact Model</span>
                </Link>
                <Link
                  to="/our-story"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#54264F]/30 text-[#54264F] text-sm font-medium hover:bg-[#FFF9F3] transition-colors"
                >
                  <span>Read Our Story</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION F: CURATED COLLECTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="max-w-2xl mb-10">
          <p className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold mb-2">
            Curated Shopping Experiences
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#28232A]">
            Thoughtful Edits for Every Moment
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {collections.map((col) => (
            <Link
              key={col.id}
              to={`/collections/${col.slug}`}
              className="group relative rounded-2xl overflow-hidden bg-[#FAF1E6] border border-[#54264F]/10 editorial-card flex flex-col"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#EEE5F5]">
                <SafeImage
                  src={col.image}
                  alt={col.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-[#783D72] font-semibold">
                    {col.subtitle}
                  </span>
                  <h3 className="font-serif text-xl text-[#28232A] mt-1 group-hover:text-[#54264F] transition-colors">
                    {col.title}
                  </h3>
                  <p className="text-xs text-[#5C535F] mt-1.5 leading-relaxed line-clamp-2">
                    {col.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#54264F] mt-4">
                  <span>Explore Edit</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION G: CUSTOMER LOVE */}
      <section className="bg-[#FAF1E6]/80 border-y border-[#54264F]/10 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold mb-2">
                Community Voices (Sample Demonstration Reviews)
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#28232A]">Customer Love</h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#EEE5F5] text-xs font-medium text-[#54264F] self-start sm:self-auto">
              Fictional Demo Testimonials
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {reviews.slice(0, 4).map((rev) => (
              <div
                key={rev.id}
                className="p-6 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-[#54264F] text-[#54264F]' : 'text-[#5C535F]/30'
                          }`}
                        />
                      ))}
                    </div>
                    <Quote className="w-4 h-4 text-[#783D72]/50" />
                  </div>
                  <p className="text-sm text-[#28232A] leading-relaxed">“{rev.comment}”</p>
                </div>

                <div className="pt-3 border-t border-[#54264F]/10">
                  <p className="text-xs font-semibold text-[#54264F]">{rev.customerName}</p>
                  <p className="text-[11px] text-[#5C535F] mt-0.5 truncate">
                    Purchased: {rev.productName}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION H: BECOME A CREATOR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="relative rounded-3xl overflow-hidden bg-[#54264F] text-[#FFF9F3] shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#F5DDE6] text-xs font-medium">
                <span className="w-2 h-2 rounded-full pride-thread" aria-hidden="true" />
                <span>Creator Collective</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-tight">
                Your Talent Deserves the Spotlight.
              </h2>
              <p className="text-base text-[#EEE5F5]/90 leading-relaxed max-w-xl">
                Have something beautiful to create? Join a community that celebrates your craft and
                helps your creations reach more people—without compromising your creative voice or
                privacy.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/become-a-creator"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#FFF9F3] text-[#54264F] text-sm font-semibold hover:bg-[#F5DDE6] transition-colors"
                >
                  <span>Start Selling With Us</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/creator-dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/25 text-[#FFF9F3] text-sm font-medium hover:bg-white/10 transition-colors"
                >
                  <span>Preview Creator Studio</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 h-72 lg:h-full min-h-[320px] relative">
              <SafeImage
                src="/images/creator-banner.jpg"
                alt="Independent artisan smiling in craft studio"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#54264F] via-[#54264F]/20 to-transparent hidden lg:block"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION I: NEWSLETTER */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="rounded-3xl bg-[#F5DDE6]/55 border border-[#54264F]/10 p-8 sm:p-12 text-center space-y-5">
          <p className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold">
            Weekly Studio Dispatch
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#28232A]">
            Stories, New Drops &amp; Little Reasons to Smile.
          </h2>
          <p className="text-sm sm:text-base text-[#5C535F] max-w-lg mx-auto">
            Receive maker spotlights, small-batch restock alerts, and seasonal gift edits—never
            spam.
          </p>

          <form
            onSubmit={handleNewsletter}
            noValidate
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-2"
          >
            <label htmlFor="home-newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="home-newsletter-email"
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-5 py-3.5 rounded-full bg-[#FFF9F3] border border-[#54264F]/20 text-sm text-[#28232A] focus:border-[#54264F] focus:outline-none"
            />
            <button
              type="submit"
              className="px-7 py-3.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-semibold hover:bg-[#783D72] transition-colors cursor-pointer"
            >
              Subscribe
            </button>
          </form>

          {newsletterFeedback && (
            <p
              role="status"
              className={`text-xs font-medium inline-flex items-center gap-1.5 ${
                newsletterFeedback.type === 'success' ? 'text-[#586B51]' : 'text-[#9E2A45]'
              }`}
            >
              {newsletterFeedback.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
              <span>{newsletterFeedback.message}</span>
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
