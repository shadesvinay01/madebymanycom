import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { StorefrontLayout } from './components/layout/StorefrontLayout';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { CollectionPage } from './pages/CollectionPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CreatorsPage } from './pages/CreatorsPage';
import { CreatorProfilePage } from './pages/CreatorProfilePage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { WishlistPage } from './pages/WishlistPage';
import { AuthPage } from './pages/AuthPage';
import { AccountPage } from './pages/AccountPage';
import { BecomeCreatorPage } from './pages/BecomeCreatorPage';
import { CreatorDashboardPage } from './pages/CreatorDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import {
  OurStoryPage,
  OurImpactPage,
  HelpFaqPage,
  ContactPage,
  PolicyPage,
} from './pages/StoryAndImpactPages';
import { NotFoundPage } from './pages/NotFoundPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <ScrollToTop />
        <StorefrontLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/collections/:slug" element={<CollectionPage />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />
            <Route path="/creators" element={<CreatorsPage />} />
            <Route path="/creators/:slug" element={<CreatorProfilePage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/account/orders/:orderId" element={<AccountPage />} />
            <Route path="/become-a-creator" element={<BecomeCreatorPage />} />
            <Route path="/creator-dashboard" element={<CreatorDashboardPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/our-story" element={<OurStoryPage />} />
            <Route path="/our-impact" element={<OurImpactPage />} />
            <Route path="/help" element={<HelpFaqPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route
              path="/shipping-policy"
              element={
                <PolicyPage
                  eyebrow="Marketplace Policies (Demo)"
                  title="Shipping Policy"
                  sections={[
                    {
                      heading: 'Studio Dispatch Timelines',
                      body: 'Each item is packed directly by its independent creator studio in recycled protective packaging. Standard dispatch estimates are 4–6 business days (illustrative).',
                    },
                    {
                      heading: 'Complimentary & Express Demo Options',
                      body: 'Orders above ₹1,499 qualify for complimentary standard demo shipping. Express priority shipping is available as an illustrative ₹149 option in checkout.',
                    },
                  ]}
                />
              }
            />
            <Route
              path="/return-policy"
              element={
                <PolicyPage
                  eyebrow="Marketplace Policies (Demo)"
                  title="Return & Care Policy"
                  sections={[
                    {
                      heading: 'Damaged or Incorrect Arrivals',
                      body: 'Because small-batch handmade goods carry subtle natural variations, minor glaze speckles or weave differences are part of the craft. Damaged or incorrect items are eligible for 7-day replacement in the demo model.',
                    },
                    {
                      heading: 'Custom & Personalised Pieces',
                      body: 'Made-to-order personalised journals or embroidery pieces are crafted specifically for you and are non-returnable unless damaged in transit.',
                    },
                  ]}
                />
              }
            />
            <Route
              path="/privacy-policy"
              element={
                <PolicyPage
                  eyebrow="Trust & Creator Privacy"
                  title="Privacy Policy"
                  sections={[
                    {
                      heading: 'Prototype Local Storage Notice',
                      body: 'This interactive prototype stores demo cart, wishlist, and account selections locally in your browser via localStorage. No personal or payment data is transmitted to external servers.',
                    },
                    {
                      heading: 'Creator Identity & Safety',
                      body: 'MADE BY MANY never requires creators to publicly reveal gender identity, sexual orientation, or exact home addresses to participate in the marketplace.',
                    },
                  ]}
                />
              }
            />
            <Route
              path="/terms"
              element={
                <PolicyPage
                  eyebrow="Prototype Guidelines"
                  title="Terms & Conditions"
                  sections={[
                    {
                      heading: 'Demonstration Prototype Scope',
                      body: 'MADE BY MANY is presented as an interactive business concept prototype. Demo orders, payment simulations, and analytics figures do not represent live commercial transactions.',
                    },
                    {
                      heading: 'Handmade Craft Authenticity',
                      body: 'Independent sellers joining the platform agree to list genuinely handcrafted, small-batch, or artisan-designed works.',
                    },
                  ]}
                />
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </StorefrontLayout>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
