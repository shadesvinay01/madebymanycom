import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CreatorCard } from '../components/creators/CreatorCard';

export const CreatorsPage: React.FC = () => {
  const { creators } = useApp();
  const [query, setQuery] = useState('');
  const [selectedSpeciality, setSelectedSpeciality] = useState('All');

  const approvedCreators = useMemo(
    () => creators.filter((c) => c.status === 'approved'),
    [creators]
  );

  const specialities = useMemo(
    () => ['All', ...Array.from(new Set(approvedCreators.map((c) => c.speciality)))],
    [approvedCreators]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return approvedCreators.filter((c) => {
      if (selectedSpeciality !== 'All' && c.speciality !== selectedSpeciality) return false;
      if (!q) return true;
      return `${c.name} ${c.shopName} ${c.speciality} ${c.location || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [approvedCreators, query, selectedSpeciality]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-3xl space-y-4 mb-10">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEE5F5] text-[#54264F] text-xs font-medium">
          Fictional Demo Maker Profiles
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#28232A]">Meet Our Creators</h1>
        <p className="text-base text-[#5C535F] leading-relaxed">
          Behind every mug, candle, journal, and woven bag sits a real creative journey. Each maker
          chooses exactly how much personal story and location to share publicly.
        </p>
      </div>

      {/* Privacy & Dignity Notice */}
      <div className="mb-8 p-4 rounded-2xl bg-[#FAF1E6] border border-[#54264F]/10 flex items-start gap-3 text-xs text-[#5C535F]">
        <Shield className="w-4 h-4 text-[#54264F] shrink-0 mt-0.5" />
        <p>
          <strong>Creator Privacy Commitment:</strong> Makers on MADE BY MANY are never required
          to disclose gender identity, orientation, or exact residential location to sell their
          work. All profiles shown here are fictional demonstration profiles.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap gap-2">
          {specialities.map((spec) => (
            <button
              key={spec}
              type="button"
              onClick={() => setSelectedSpeciality(spec)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                selectedSpeciality === spec
                  ? 'bg-[#54264F] text-[#FFF9F3]'
                  : 'bg-[#FAF1E6] text-[#28232A] hover:bg-[#EEE5F5]'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-[#5C535F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search creators..."
            className="w-full pl-9 pr-4 py-2 rounded-full bg-[#FAF1E6] border border-[#54264F]/15 text-sm focus:border-[#54264F] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filtered.map((creator) => (
          <CreatorCard key={creator.id} creator={creator} />
        ))}
      </div>

      <div className="mt-16 p-8 sm:p-10 rounded-3xl bg-[#EEE5F5]/65 border border-[#54264F]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#28232A]">
            Are you an independent maker?
          </h2>
          <p className="text-sm text-[#5C535F] mt-1">
            Apply to showcase your handmade collection on MADE BY MANY.
          </p>
        </div>
        <Link
          to="/become-a-creator"
          className="px-6 py-3 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-medium hover:bg-[#783D72] transition-colors shrink-0"
        >
          Apply as a Creator
        </Link>
      </div>
    </div>
  );
};
