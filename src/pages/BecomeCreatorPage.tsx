import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Sparkles, Shield, Upload, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CreatorApplication } from '../types';
import { SafeImage } from '../components/ui/SafeImage';

const DEMO_SAMPLE_GALLERY = [
  '/images/prod-ceramic-mug.jpg',
  '/images/prod-clay-earrings.jpg',
  '/images/prod-rainbow-tote.jpg',
  '/images/prod-soy-candle.jpg',
  '/images/prod-embroidered-hoop.jpg',
  '/images/prod-memory-journal.jpg',
];

export const BecomeCreatorPage: React.FC = () => {
  const { categories, applications, submitCreatorApplication, showToast } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [shopName, setShopName] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['Home Décor']);
  const [craftDescription, setCraftDescription] = useState('');
  const [story, setStory] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [location, setLocation] = useState('');
  const [selectedImages, setSelectedImages] = useState<string[]>([DEMO_SAMPLE_GALLERY[0]]);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedApp, setSubmittedApp] = useState<CreatorApplication | null>(null);

  const toggleCategory = (catName: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catName) ? prev.filter((c) => c !== catName) : [...prev, catName]
    );
  };

  const toggleSampleImage = (url: string) => {
    setSelectedImages((prev) =>
      prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url].slice(0, 4)
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedImages((prev) => [reader.result as string, ...prev].slice(0, 4));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!fullName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone.trim() || !shopName.trim()) {
      setFormError('Please fill in your full name, valid email, contact number, and brand/shop name.');
      return;
    }
    if (selectedCategories.length === 0) {
      setFormError('Select at least one product category.');
      return;
    }
    if (craftDescription.trim().length < 15 || story.trim().length < 15) {
      setFormError('Please share a brief craft description and creator story (15+ characters each).');
      return;
    }
    if (!agreedTerms) {
      setFormError('Please agree to the creator community terms.');
      return;
    }

    const app = submitCreatorApplication({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      shopName: shopName.trim(),
      categories: selectedCategories,
      craftDescription: craftDescription.trim(),
      story: story.trim(),
      portfolioUrl: portfolioUrl.trim() || undefined,
      location: location.trim() || undefined,
      sampleImages: selectedImages.length > 0 ? selectedImages : [DEMO_SAMPLE_GALLERY[0]],
      agreedTerms,
    });

    setSubmittedApp(app);
    showToast({
      type: 'success',
      title: 'Application submitted!',
      description: 'You can review or approve it inside the Admin Demo Console.',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const statusTone = (status: CreatorApplication['status']) => {
    if (status === 'Approved') return 'bg-[#A9B9A1]/30 text-[#28232A]';
    if (status === 'Under Review') return 'bg-[#EEE5F5] text-[#54264F]';
    if (status === 'Rejected' || status === 'Changes Requested') return 'bg-[#F5DDE6] text-[#9E2A45]';
    return 'bg-[#FAF1E6] text-[#54264F]';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Intro Hero */}
      <div className="max-w-3xl space-y-4 mb-10">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEE5F5] text-[#54264F] text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Creator Onboarding (Interactive Demo Flow)</span>
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#28232A]">
          Your Talent Deserves the Spotlight.
        </h1>
        <p className="text-base text-[#5C535F] leading-relaxed">
          Apply to join MADE BY MANY—a curated, welcoming marketplace celebrating women
          entrepreneurs, homemakers, and independent artisans.
        </p>
      </div>

      {/* Confirmation State */}
      {submittedApp && (
        <div className="mb-10 p-6 sm:p-8 rounded-3xl bg-[#EEE5F5]/75 border border-[#54264F]/20 space-y-5 animate-fade-in">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-[#586B51] shrink-0 mt-0.5" />
            <div>
              <span className="text-xs uppercase tracking-widest text-[#783D72] font-semibold">
                Application Submitted (Demo)
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#28232A] mt-1">
                Thank you, {submittedApp.fullName}!
              </h2>
              <p className="text-sm text-[#5C535F] mt-1">
                We’ve recorded your studio application for <strong>{submittedApp.shopName}</strong>.
              </p>
            </div>
          </div>

          {/* Status Lifecycle Preview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {(['Submitted', 'Under Review', 'Approved', 'Changes Requested'] as const).map(
              (st) => (
                <div
                  key={st}
                  className={`p-3 rounded-xl border text-center text-xs font-medium ${
                    submittedApp.status === st
                      ? 'bg-[#54264F] text-[#FFF9F3] border-[#54264F]'
                      : 'bg-[#FFF9F3] text-[#5C535F] border-[#54264F]/10'
                  }`}
                >
                  {st}
                </div>
              )
            )}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/creator-dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72]"
            >
              <span>Enter Creator Demo Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#54264F]/30 text-[#54264F] text-xs font-semibold hover:bg-[#FFF9F3]"
            >
              <span>Review in Admin Console</span>
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Application Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-[#FFF9F3] border border-[#54264F]/15 space-y-6"
        >
          <h2 className="font-serif text-2xl text-[#28232A]">Creator Application Form</h2>

          {formError && (
            <div role="alert" className="p-3.5 rounded-xl bg-[#F5DDE6] text-[#9E2A45] text-xs font-medium">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="app-name" className="block text-xs font-medium text-[#5C535F] mb-1">
                Full Name *
              </label>
              <input
                id="app-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="app-email" className="block text-xs font-medium text-[#5C535F] mb-1">
                Email Address *
              </label>
              <input
                id="app-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="studio@example.com"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="app-phone" className="block text-xs font-medium text-[#5C535F] mb-1">
                Contact Number *
              </label>
              <input
                id="app-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98201 00000"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="app-shop" className="block text-xs font-medium text-[#5C535F] mb-1">
                Brand / Shop Name *
              </label>
              <input
                id="app-shop"
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Moss & Clay Studio"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
              />
            </div>
          </div>

          <div>
            <p className="block text-xs font-medium text-[#5C535F] mb-2">
              Product Categories * (Select all that apply)
            </p>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = selectedCategories.includes(cat.name);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.name)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#54264F] text-[#FFF9F3] border-[#54264F]'
                        : 'bg-[#FAF1E6] text-[#28232A] border-[#54264F]/15 hover:border-[#54264F]'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="app-craft" className="block text-xs font-medium text-[#5C535F] mb-1">
              Craft Description *
            </label>
            <textarea
              id="app-craft"
              rows={3}
              value={craftDescription}
              onChange={(e) => setCraftDescription(e.target.value)}
              placeholder="Describe your materials, handmade techniques, and batch sizes..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
            />
          </div>

          <div>
            <label htmlFor="app-story" className="block text-xs font-medium text-[#5C535F] mb-1">
              Short Creator Story *
            </label>
            <textarea
              id="app-story"
              rows={3}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="Share what inspires your creative journey (only share what you wish to make public)..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="app-portfolio" className="block text-xs font-medium text-[#5C535F] mb-1">
                Portfolio or Social Link (Optional)
              </label>
              <input
                id="app-portfolio"
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://instagram.com/yourstudio"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="app-loc" className="block text-xs font-medium text-[#5C535F] mb-1">
                City / Region (Optional — Privacy Respected)
              </label>
              <input
                id="app-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Jaipur (or leave blank)"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
              />
            </div>
          </div>

          {/* Product Photographs (Upload or choose demo sample) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#5C535F]">
                Product Photographs (Upload or pick demo craft samples)
              </span>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#54264F] hover:underline cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="sr-only" />
              </label>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {DEMO_SAMPLE_GALLERY.map((img) => {
                const selected = selectedImages.includes(img);
                return (
                  <button
                    key={img}
                    type="button"
                    onClick={() => toggleSampleImage(img)}
                    className={`aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      selected ? 'border-[#54264F] scale-95 shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <SafeImage src={img} alt="Sample craft" className="w-full h-full object-cover" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FAF1E6] border border-[#54264F]/10 flex items-start gap-2.5 text-xs text-[#5C535F]">
            <Shield className="w-4 h-4 text-[#54264F] shrink-0 mt-0.5" />
            <span>
              We never require creators to disclose gender identity, sexual orientation, or exact
              residential details. You remain in control of your public bio.
            </span>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#5C535F] cursor-pointer">
            <input
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => setAgreedTerms(e.target.checked)}
              className="mt-0.5 accent-[#54264F]"
            />
            <span>
              I confirm my creations are handmade or artisan-crafted and agree to the{' '}
              <Link to="/terms" className="text-[#54264F] underline">
                Seller Terms (Demo)
              </Link>
              .
            </span>
          </label>

          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-semibold hover:bg-[#783D72] transition-colors cursor-pointer"
          >
            Submit Creator Application (Demo)
          </button>
        </form>

        {/* Application Status Tracker */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="p-6 rounded-3xl bg-[#FAF1E6] border border-[#54264F]/15 space-y-4">
            <h3 className="font-serif text-xl text-[#28232A]">Recent Demo Applications</h3>
            <p className="text-xs text-[#5C535F]">
              Live tracker synced with the Admin Demo Console.
            </p>
            <div className="space-y-3">
              {applications.slice(0, 4).map((app) => (
                <div
                  key={app.id}
                  className="p-3.5 rounded-xl bg-[#FFF9F3] border border-[#54264F]/10 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#28232A] truncate">{app.shopName}</p>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${statusTone(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C535F]">{app.fullName}</p>
                </div>
              ))}
            </div>
            <Link
              to="/creator-dashboard"
              className="block text-center w-full py-2.5 rounded-full border border-[#54264F] text-xs font-semibold text-[#54264F] hover:bg-[#EEE5F5]"
            >
              Explore Creator Studio Dashboard →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};
