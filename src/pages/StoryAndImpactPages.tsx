import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, CheckCircle2, HeartHandshake, Leaf, Sparkles, ArrowRight } from 'lucide-react';
import { SafeImage } from '../components/ui/SafeImage';
import { useApp } from '../context/AppContext';

export const OurStoryPage: React.FC = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
    <div className="space-y-4 max-w-3xl">
      <p className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold">Our Story</p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#28232A] leading-tight">
        Every Creation Has a Story. Every Creator Deserves a Stage.
      </h1>
      <p className="text-lg text-[#5C535F] leading-relaxed">
        MADE BY MANY was conceived as an editorial, human-centred marketplace where thoughtful
        consumers discover objects crafted in small batches by women entrepreneurs, homemakers,
        and independent local artisans.
      </p>
    </div>

    <div className="rounded-3xl overflow-hidden aspect-[16/9] bg-[#FAF1E6] border border-[#54264F]/10">
      <SafeImage
        src="/images/hero-studio.jpg"
        alt="Artisans crafting together"
        className="w-full h-full object-cover"
      />
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[
        {
          icon: Sparkles,
          title: 'Craft Over Commodity',
          desc: 'We reject disposable mass-produced trends in favour of tactile ceramics, natural dyes, slow stitching, and small-batch care.',
        },
        {
          icon: HeartHandshake,
          title: 'Dignity & Privacy First',
          desc: 'Makers choose their own stories, pronouns, and public location visibility—never reduced to a marketing trope.',
        },
        {
          icon: Leaf,
          title: 'Sustainable Livelihoods',
          desc: 'Transparent commission structures and direct studio-to-door storytelling help independent studios thrive.',
        },
      ].map((pillar) => {
        const Icon = pillar.icon;
        return (
          <div
            key={pillar.title}
            className="p-6 rounded-2xl bg-[#FAF1E6] border border-[#54264F]/10 space-y-3"
          >
            <Icon className="w-6 h-6 text-[#54264F]" />
            <h2 className="font-serif text-2xl text-[#28232A]">{pillar.title}</h2>
            <p className="text-sm text-[#5C535F] leading-relaxed">{pillar.desc}</p>
          </div>
        );
      })}
    </div>

    <div className="flex flex-wrap gap-3">
      <Link
        to="/shop"
        className="px-7 py-3.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-medium hover:bg-[#783D72]"
      >
        Explore Handmade Creations
      </Link>
      <Link
        to="/become-a-creator"
        className="px-7 py-3.5 rounded-full border border-[#54264F]/30 text-[#54264F] text-sm font-medium hover:bg-[#EEE5F5]"
      >
        Become a Creator
      </Link>
    </div>
  </div>
);

export const OurImpactPage: React.FC = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
    <div className="space-y-4 max-w-3xl">
      <span className="px-3 py-1 rounded-full bg-[#EEE5F5] text-[#54264F] text-xs font-medium">
        Sample Demonstration Metrics
      </span>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#28232A]">
        More Than Shopping. A Little More Meaning.
      </h1>
      <p className="text-base text-[#5C535F] leading-relaxed">
        The figures below illustrate how MADE BY MANY tracks creator empowerment and sustainable
        craft practices. All numbers shown in this prototype are sample demonstration metrics until
        verified marketplace operations begin.
      </p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      {[
        { metric: '140+ (Sample)', title: 'Independent Creators Supported', body: 'Women-led studios, home-based makers, and family craft workshops across cities and towns.' },
        { metric: '3,800+ (Sample)', title: 'Products Made by Hand', body: 'Each item crafted in small batches without factory assembly lines.' },
        { metric: '88% (Sample)', title: 'Revenue Retained by Makers', body: 'Transparent 12% demo platform commission covers curation, discovery, and support.' },
        { metric: '100% (Sample)', title: 'Plastic-Free Dispatch Target', body: 'Recycled honeycomb wrap, paper tape, and reusable studio packaging.' },
      ].map((card) => (
        <div
          key={card.title}
          className="p-7 rounded-3xl bg-[#FAF1E6] border border-[#54264F]/10 space-y-2"
        >
          <p className="font-serif text-3xl text-[#54264F]">{card.metric}</p>
          <h2 className="font-serif text-xl text-[#28232A]">{card.title}</h2>
          <p className="text-sm text-[#5C535F] leading-relaxed">{card.body}</p>
        </div>
      ))}
    </div>
  </div>
);

const FAQS = [
  {
    q: 'Are the products, creators, and orders on this site real?',
    a: 'This is an interactive product concept and demonstration prototype for MADE BY MANY. All creator profiles, reviews, orders, metrics, and checkout flows run on fictional local demo data.',
  },
  {
    q: 'How do creators protect their privacy on MADE BY MANY?',
    a: 'Creators never have to disclose gender identity, sexual orientation, or exact home addresses publicly. Each maker decides what biography and city/region information appears on their profile.',
  },
  {
    q: 'How can I test the Creator and Admin dashboards?',
    a: 'Open the Account menu in the top navigation bar and select "Customer", "Creator", or "Admin" under Switch Demo Perspective—or use the 1-Click Demo Access cards on the Sign In page.',
  },
  {
    q: 'What promo codes work in the shopping bag?',
    a: 'Try WELCOME10 (10% off orders ₹500+), MAKERLOVE (₹200 off ₹1,500+), or PRIDE15 (15% off ₹800+). You can also create new demo coupons in the Admin Console.',
  },
];

export const HelpFaqPage: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold">
          Help Centre
        </p>
        <h1 className="font-serif text-4xl text-[#28232A] mt-1">Frequently Asked Questions</h1>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={item.q}
              className="rounded-2xl bg-[#FFF9F3] border border-[#54264F]/15 overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full px-6 py-4 flex items-center justify-between text-left font-medium text-[#28232A] cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#54264F] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm text-[#5C535F] leading-relaxed">{item.a}</div>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-6 rounded-2xl bg-[#FAF1E6] border border-[#54264F]/10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl text-[#28232A]">Still have a question?</h2>
          <p className="text-xs text-[#5C535F] mt-0.5">Send a demo message through our contact page.</p>
        </div>
        <Link
          to="/contact"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold"
        >
          <span>Contact Us</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.trim().length < 8) {
      showToast({ type: 'error', title: 'Please complete all fields (message 8+ chars).' });
      return;
    }
    setSent(true);
    showToast({ type: 'success', title: 'Demo message received!' });
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold">
          Get in Touch
        </p>
        <h1 className="font-serif text-4xl text-[#28232A] mt-1">Contact MADE BY MANY</h1>
        <p className="text-sm text-[#5C535F] mt-2">
          Demo inquiry form for marketplace partnerships, press, or creator support.
        </p>
      </div>

      {sent && (
        <div className="p-4 rounded-2xl bg-[#A9B9A1]/25 text-[#28232A] text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-[#586B51]" />
          <span>Thank you! Your demonstration inquiry has been recorded locally.</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="p-6 sm:p-8 rounded-3xl bg-[#FFF9F3] border border-[#54264F]/15 space-y-4"
      >
        <div>
          <label className="block text-xs font-medium text-[#5C535F] mb-1">Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5C535F] mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5C535F] mb-1">Message</label>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-7 py-3 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-semibold hover:bg-[#783D72] cursor-pointer"
        >
          Send Demo Message
        </button>
      </form>
    </div>
  );
};

export const PolicyPage: React.FC<{
  title: string;
  eyebrow: string;
  sections: Array<{ heading: string; body: string }>;
}> = ({ title, eyebrow, sections }) => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
    <div>
      <p className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold">{eyebrow}</p>
      <h1 className="font-serif text-4xl text-[#28232A] mt-1">{title}</h1>
    </div>
    <div className="space-y-6">
      {sections.map((s) => (
        <section
          key={s.heading}
          className="p-6 rounded-2xl bg-[#FAF1E6]/70 border border-[#54264F]/10 space-y-2"
        >
          <h2 className="font-serif text-xl text-[#28232A]">{s.heading}</h2>
          <p className="text-sm text-[#5C535F] leading-relaxed">{s.body}</p>
        </section>
      ))}
    </div>
  </div>
);
