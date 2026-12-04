# MADE BY MANY — Handmade Artisan E-Commerce Marketplace Prototype

> **"Every Creation Has a Story. Every Creator Deserves a Stage."**
>
> *"Shop handmade. Celebrate individuality. Empower creators."*

An editorial, interactive e-commerce marketplace prototype celebrating handmade creations crafted by women entrepreneurs, homemakers, and independent local artisans.

## Key Features

- **Editorial Storefront (`/`):** Split hero showcase, 10 image-led craft categories, featured creations with live filter & sort, maker spotlights, sample impact metrics, 8 curated collections, customer testimonials, creator banner, and newsletter signup.
- **Full Catalogue & Discovery (`/shop`, `/collections/:slug`):** Keyword search overlay (products, creators, categories, recent & popular searches), multi-faceted filtering (category, price range, creator, rating, edition, stock), sorting, load-more pagination, and recently viewed items.
- **Product Detail & Creator Storefronts (`/product/:slug`, `/creators`, `/creators/:slug`):** Multi-image gallery with zoom modal, variant & stock-aware quantity selection, handmade story & specs accordions, prominent **"Made By"** creator spotlight, interactive demo reviews, and privacy-respecting creator profiles.
- **Shopping Bag, Wishlist & 6-Step Checkout (`/cart`, `/wishlist`, `/checkout`):** Persistent localStorage cart & wishlist, variant switching, promo codes (`WELCOME10`, `MAKERLOVE`, `PRIDE15`), simulated 6-step checkout flow, and illustrative order confirmation.
- **Customer, Creator & Admin Demo Portals (`/login`, `/account`, `/become-a-creator`, `/creator-dashboard`, `/admin`):**
  - **Customer:** Demo registration/login/reset, profile & address book, order timeline tracking & cancellation.
  - **Creator:** Onboarding application flow + scoped Creator Studio with product CRUD, order fulfillment, Recharts analytics, and demo payouts.
  - **Admin:** Marketplace overview chart, creator application approval/rejection, product moderation, order management, coupon creation, and storefront settings.

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4**
- **React Router v7**
- **Lucide React** & **Recharts**

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

*Note: All creator profiles, reviews, orders, analytics figures, accounts, and payment steps in this prototype use fictional demonstration data stored locally in the browser.*
