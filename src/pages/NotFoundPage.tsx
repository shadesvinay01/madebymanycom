import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export const NotFoundPage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
    <div className="w-16 h-16 rounded-full bg-[#EEE5F5] text-[#54264F] flex items-center justify-center mx-auto">
      <Sparkles className="w-7 h-7" />
    </div>
    <p className="text-xs uppercase tracking-[0.2em] text-[#783D72] font-semibold">404</p>
    <h1 className="font-serif text-4xl sm:text-5xl text-[#28232A]">Page Not Found</h1>
    <p className="text-sm sm:text-base text-[#5C535F] max-w-md mx-auto">
      The studio or creation you were looking for could not be found. Return to the homepage or
      explore our handmade catalogue.
    </p>
    <div className="flex justify-center gap-3 pt-2">
      <Link
        to="/"
        className="px-6 py-3 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-medium hover:bg-[#783D72]"
      >
        Back to Home
      </Link>
      <Link
        to="/shop"
        className="px-6 py-3 rounded-full border border-[#54264F]/30 text-[#54264F] text-sm font-medium hover:bg-[#EEE5F5]"
      >
        Shop Catalogue
      </Link>
    </div>
  </div>
);
