import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../ui/BrandLogo';

export const Footer: React.FC = () => {
  const { categories, subscribeNewsletter } = useApp();
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(email);
    setFeedback({ type: res.ok ? 'success' : 'error', text: res.message });
    if (res.ok) setEmail('');
  };

  return (
    <footer className="bg-[#28232A] text-[#FFF9F3] mt-20">
      <div className="h-[3px] w-full pride-thread" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-4 space-y-5">
            <div className="inline-block bg-[#FFF9F3] px-4 py-2.5 rounded-xl">
              <BrandLogo showTagline />
            </div>
            <p className="text-sm text-[#EEE5F5]/80 leading-relaxed max-w-sm">
              Every Creation Has a Story. Every Creator Deserves a Stage. Shop handmade, celebrate
              individuality, and empower independent women and LGBTQ+ artisans.
            </p>

            <form onSubmit={handleSubscribe} className="space-y-2.5 pt-2" noValidate>
              <label htmlFor="footer-newsletter" className="block text-xs uppercase tracking-widest text-[#F5DDE6]">
                Join Our Stories & New Drops
              </label>
              <div className="flex gap-2">
                <input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-white/10 border border-white/15 text-sm text-[#FFF9F3] placeholder:text-white/45 focus:border-[#F5DDE6] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="px-4 py-2.5 rounded-full bg-[#783D72] hover:bg-[#54264F] text-white text-sm font-medium inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                >
                  <span>Join</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              {feedback && (
                <p
                  className={`text-xs flex items-center gap-1.5 ${
                    feedback.type === 'success' ? 'text-[#A9B9A1]' : 'text-[#F5DDE6]'
                  }`}
                >
                  {feedback.type === 'success' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>{feedback.text}</span>
                </p>
              )}
            </form>
          </div>

          {/* Shop & Categories */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-serif text-base text-[#F5DDE6]">Explore & Shop</h3>
            <ul className="space-y-2 text-sm text-[#EEE5F5]/80">
              <li>
                <Link to="/shop" className="hover:text-white transition-colors">
                  Shop All Creations
                </Link>
              </li>
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/shop?category=${encodeURIComponent(cat.name)}`}
                    className="hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Community & Story */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-serif text-base text-[#F5DDE6]">Community</h3>
            <ul className="space-y-2 text-sm text-[#EEE5F5]/80">
              <li>
                <Link to="/our-story" className="hover:text-white transition-colors">
                  About Us & Mission
                </Link>
              </li>
              <li>
                <Link to="/creators" className="hover:text-white transition-colors">
                  Meet the Creators
                </Link>
              </li>
              <li>
                <Link to="/our-impact" className="hover:text-white transition-colors">
                  Our Impact
                </Link>
              </li>
              <li>
                <Link to="/become-a-creator" className="hover:text-white transition-colors">
                  Become a Creator
                </Link>
              </li>
              <li>
                <Link to="/creator-dashboard" className="hover:text-white transition-colors">
                  Creator Demo Studio
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  Admin Demo Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Care & Policies */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-serif text-base text-[#F5DDE6]">Support & Policies</h3>
            <ul className="space-y-2 text-sm text-[#EEE5F5]/80">
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/help" className="hover:text-white transition-colors">
                  Help Centre & FAQs
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="hover:text-white transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/return-policy" className="hover:text-white transition-colors">
                  Return & Care Policy
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms & Conditions
                </Link>
              </li>
            </ul>

            <div className="pt-3 flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs transition-colors"
              >
                Instagram
              </a>
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs transition-colors"
              >
                Pinterest
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs transition-colors"
              >
                YouTube
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal, Demo Disclaimer & Payment Method Badges */}
        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#EEE5F5]/65">
          <div className="space-y-1">
            <p>© 2026 MADE BY MANY — Concept & Interactive Prototype Showcase.</p>
            <p>
              All creator profiles, customer reviews, orders, payment methods, and impact metrics shown are
              fictional demonstration data.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2" aria-label="Accepted demo payment methods">
            {['UPI (Demo)', 'Visa', 'Mastercard', 'RuPay', 'COD (Demo)'].map((method) => (
              <span
                key={method}
                className="px-2.5 py-1 rounded-md border border-white/15 bg-white/5 text-[11px] text-[#EEE5F5]"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
