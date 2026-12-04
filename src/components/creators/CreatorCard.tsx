import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowUpRight } from 'lucide-react';
import type { CreatorProfile } from '../../types';
import { SafeImage } from '../ui/SafeImage';

interface CreatorCardProps {
  creator: CreatorProfile;
}

export const CreatorCard: React.FC<CreatorCardProps> = ({ creator }) => {
  return (
    <article className="bg-[#FFF9F3] rounded-2xl border border-[#54264F]/10 overflow-hidden editorial-card flex flex-col">
      <div className="relative aspect-[4/3] bg-[#FAF1E6] overflow-hidden">
        <SafeImage
          src={creator.avatar}
          alt={creator.name}
          fallbackLabel={creator.shopName}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-full bg-[#FFF9F3]/95 backdrop-blur-xs text-[11px] font-medium text-[#54264F] shadow-xs">
            {creator.speciality}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-serif text-xl text-[#28232A]">{creator.shopName}</h3>
              <p className="text-xs text-[#783D72] font-medium">{creator.name}</p>
            </div>
          </div>

          {creator.shareLocationPublicly && creator.location && (
            <p className="inline-flex items-center gap-1 text-xs text-[#5C535F]">
              <MapPin className="w-3.5 h-3.5 text-[#783D72]" />
              <span>{creator.location}</span>
            </p>
          )}

          <p className="text-sm text-[#5C535F] leading-relaxed line-clamp-3">
            {creator.shortBio}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#54264F]/10">
          <Link
            to={`/creators/${creator.slug}`}
            className="py-2 px-3 rounded-full border border-[#54264F]/25 text-center text-xs font-medium text-[#54264F] hover:bg-[#EEE5F5] transition-colors"
          >
            View Story
          </Link>
          <Link
            to={`/shop?creator=${encodeURIComponent(creator.id)}`}
            className="py-2 px-3 rounded-full bg-[#54264F] text-center text-xs font-medium text-[#FFF9F3] hover:bg-[#783D72] transition-colors inline-flex items-center justify-center gap-1"
          >
            <span>Explore Work</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
