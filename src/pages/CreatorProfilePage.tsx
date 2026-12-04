import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Share2,
  Heart,
  Sparkles,
  Shield,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/ui/SafeImage';
import { ProductGrid } from '../components/products/ProductGrid';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDate } from '../utils/format';

export const CreatorProfilePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { creators, products, currentUser, toggleFollowCreator, showToast } = useApp();

  const creator = creators.find((c) => c.slug === slug);

  const creatorProducts = useMemo(
    () =>
      creator
        ? products.filter((p) => p.creatorId === creator.id && p.status === 'approved')
        : [],
    [creator, products]
  );

  if (!creator) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={Sparkles}
          title="Creator studio not found"
          description="This demo creator storefront could not be found."
          actionLabel="Meet Our Creators"
          actionTo="/creators"
        />
      </div>
    );
  }

  const isFollowing = Boolean(currentUser?.followedCreatorIds.includes(creator.id));

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast({ type: 'success', title: 'Creator profile link copied' });
    } catch {
      showToast({ type: 'info', title: 'Share link ready', description: window.location.href });
    }
  };

  return (
    <div className="pb-16">
      {/* Cover Banner */}
      <div className="relative h-56 sm:h-72 lg:h-80 bg-[#54264F] overflow-hidden">
        <SafeImage
          src={creator.coverImage}
          alt={`${creator.shopName} workshop`}
          className="w-full h-full object-cover opacity-80"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#28232A]/75 via-[#28232A]/20 to-transparent"
          aria-hidden="true"
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header Card */}
        <div className="-mt-16 relative z-10 rounded-3xl bg-[#FFF9F3] border border-[#54264F]/15 p-6 sm:p-8 shadow-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-4 border-[#FFF9F3] shadow-md bg-[#FAF1E6] shrink-0">
                <SafeImage
                  src={creator.avatar}
                  alt={creator.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-0.5 rounded-full bg-[#EEE5F5] text-[#54264F] text-xs font-medium">
                    {creator.speciality}
                  </span>
                  <span className="text-xs text-[#5C535F]">Fictional Demo Creator</span>
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl text-[#28232A]">
                  {creator.shopName}
                </h1>
                <p className="text-sm font-medium text-[#783D72]">{creator.name}</p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#5C535F] pt-1">
                  {creator.shareLocationPublicly && creator.location ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#783D72]" />
                      {creator.location}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <Shield className="w-3.5 h-3.5 text-[#783D72]" />
                      Location kept private by creator
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#783D72]" />
                    Joined {formatDate(creator.joinedDate)}
                  </span>
                  <span>{creator.followersCount.toLocaleString('en-IN')} followers</span>
                </div>
              </div>
            </div>

            {/* Follow & Share Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => toggleFollowCreator(creator.id)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  isFollowing
                    ? 'bg-[#F5DDE6] text-[#54264F] border border-[#54264F]/20'
                    : 'bg-[#54264F] text-[#FFF9F3] hover:bg-[#783D72]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFollowing ? 'fill-[#54264F]' : ''}`} />
                <span>{isFollowing ? 'Following Studio' : 'Follow Creator'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#54264F]/25 text-[#54264F] text-xs font-semibold hover:bg-[#EEE5F5] transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>
          </div>

          {/* Story & Inspiration Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8 pt-8 border-t border-[#54264F]/10">
            <div className="lg:col-span-8 space-y-4">
              <h2 className="font-serif text-2xl text-[#28232A]">Story &amp; Craft Journey</h2>
              <p className="text-sm sm:text-base text-[#5C535F] leading-relaxed">
                {creator.story}
              </p>
              {creator.inspiration && (
                <div className="p-4 rounded-2xl bg-[#FAF1E6] border border-[#54264F]/10">
                  <p className="text-xs uppercase tracking-widest text-[#783D72] font-semibold">
                    Current Inspiration
                  </p>
                  <p className="text-sm text-[#28232A] mt-1">{creator.inspiration}</p>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 space-y-4">
              <div className="p-5 rounded-2xl bg-[#FAF1E6] border border-[#54264F]/10 space-y-3">
                <p className="text-xs uppercase tracking-widest text-[#783D72] font-semibold">
                  Studio Categories
                </p>
                <div className="flex flex-wrap gap-2">
                  {creator.categories.map((cat) => (
                    <Link
                      key={cat}
                      to={`/shop?category=${encodeURIComponent(cat)}`}
                      className="px-3 py-1 rounded-full bg-[#FFF9F3] border border-[#54264F]/15 text-xs text-[#54264F] hover:bg-[#EEE5F5]"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>

                {creator.socialLinks && (
                  <div className="pt-3 border-t border-[#54264F]/10 space-y-2">
                    <p className="text-xs uppercase tracking-widest text-[#783D72] font-semibold">
                      Supplied Links
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {creator.socialLinks.instagram && (
                        <a
                          href={creator.socialLinks.instagram}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[#54264F] hover:underline"
                        >
                          Instagram <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {creator.socialLinks.pinterest && (
                        <a
                          href={creator.socialLinks.pinterest}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[#54264F] hover:underline"
                        >
                          Pinterest <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {creator.socialLinks.website && (
                        <a
                          href={creator.socialLinks.website}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[#54264F] hover:underline"
                        >
                          Portfolio <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Creator Products */}
        <section className="mt-14">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="font-serif text-3xl text-[#28232A]">
                Creations by {creator.shopName}
              </h2>
              <p className="text-sm text-[#5C535F] mt-1">
                {creatorProducts.length} handmade{' '}
                {creatorProducts.length === 1 ? 'piece' : 'pieces'} available
              </p>
            </div>
          </div>

          {creatorProducts.length > 0 ? (
            <ProductGrid products={creatorProducts} />
          ) : (
            <EmptyState
              icon={Sparkles}
              title="No active pieces right now"
              description="This creator studio is preparing a new batch."
              actionLabel="Browse Other Makers"
              actionTo="/creators"
            />
          )}
        </section>
      </div>
    </div>
  );
};
