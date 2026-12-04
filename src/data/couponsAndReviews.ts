import type { Coupon, Review } from '../types';

export const INITIAL_COUPONS: Coupon[] = [
  {
    code: 'WELCOME10',
    description: '10% off your first handmade order (Demo Promo)',
    type: 'percentage',
    value: 10,
    minOrder: 500,
    active: true,
    expiresAt: '2026-12-31',
  },
  {
    code: 'MAKERLOVE',
    description: '₹200 off orders ₹1,500+ supporting independent studios',
    type: 'flat',
    value: 200,
    minOrder: 1500,
    active: true,
    expiresAt: '2026-12-31',
  },
  {
    code: 'PRIDE15',
    description: '15% off Pride Collection & featured craft pieces',
    type: 'percentage',
    value: 15,
    minOrder: 800,
    active: true,
    expiresAt: '2026-12-31',
  },
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    productId: 'prod-1',
    productName: 'Handwoven Rainbow Accent Tote',
    customerName: 'Ananya Deshmukh (Sample Review)',
    rating: 5,
    comment:
      'The weave is remarkably sturdy and the muted rainbow stripe feels so tasteful for everyday work commutes. Knowing it was loomed in small batches makes carrying it special.',
    date: '2026-11-18',
    isSample: true,
    verifiedDemoPurchase: true,
  },
  {
    id: 'rev-2',
    productId: 'prod-2',
    productName: 'Lavender & Cedar Botanical Soy Candle',
    customerName: 'Rohan & Kabir (Sample Review)',
    rating: 5,
    comment:
      'Warm, calming throw without feeling synthetic. The handwritten note from the maker inside the kraft box made it feel like a gift from a friend.',
    date: '2026-11-12',
    isSample: true,
    verifiedDemoPurchase: true,
  },
  {
    id: 'rev-3',
    productId: 'prod-3',
    productName: 'Terracotta Arch Brass Earrings',
    customerName: 'Meera Nair (Sample Review)',
    rating: 5,
    comment:
      'Featherlight on the ear and the plum-terracotta palette pairs effortlessly with linen kurtas and blazers alike.',
    date: '2026-11-04',
    isSample: true,
    verifiedDemoPurchase: true,
  },
  {
    id: 'rev-4',
    productId: 'prod-4',
    productName: 'Plum Linen Memory Journal',
    customerName: 'Devika Sen (Sample Review)',
    rating: 5,
    comment:
      'Deckle-edge cotton pages take fountain pen ink beautifully with zero bleed-through. Easily the finest handmade notebook I own.',
    date: '2026-10-29',
    isSample: true,
    verifiedDemoPurchase: true,
  },
  {
    id: 'rev-5',
    productId: 'prod-6',
    productName: 'Speckled Plum Stoneware Mug',
    customerName: 'Samir Kulkarni (Sample Review)',
    rating: 4,
    comment:
      'Gorgeous glaze variations and comfortable thumb rest on the handle. Feels grounded and tactile during morning chai.',
    date: '2026-10-21',
    isSample: true,
    verifiedDemoPurchase: true,
  },
  {
    id: 'rev-6',
    productId: 'prod-8',
    productName: 'Quiet Morning Artisan Gift Hamper',
    customerName: 'Nisha Thomas (Sample Review)',
    rating: 5,
    comment:
      'Ordered this for a colleague’s milestone. Every piece inside felt curated with care rather than filler.',
    date: '2026-10-15',
    isSample: true,
    verifiedDemoPurchase: true,
  },
  {
    id: 'rev-7',
    productId: 'prod-5',
    productName: 'Wildflower Linen Embroidery Hoop',
    customerName: 'Tara Bose (Sample Review)',
    rating: 5,
    comment:
      'The tiny French knots and colour transitions look like a miniature meadow on my reading nook wall.',
    date: '2026-10-08',
    isSample: true,
    verifiedDemoPurchase: true,
  },
  {
    id: 'rev-8',
    productId: 'prod-7',
    productName: 'Prism Pearl & Glass Collar Necklace',
    customerName: 'Vikramaditya Rao (Sample Review)',
    rating: 5,
    comment:
      'Subtle, luminous, and remarkably well-balanced around the collarbone. Received compliments all evening.',
    date: '2026-09-30',
    isSample: true,
    verifiedDemoPurchase: true,
  },
];
