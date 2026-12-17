export type ProductStatus = 'active' | 'draft' | 'out_of_stock';
export type ProductBadge = 'new' | 'sale' | 'featured' | 'low_stock';

export interface Category {
  id: string;
  slug: string;
  name: string;
  parentSlug: string | null;
  description: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  option: string;
  priceCents: number;
  stock: number;
}

export interface ProductReview {
  id: string;
  productSlug: string;
  author: string;
  rating: number;
  body: string;
  status: 'approved' | 'pending';
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  description: string;
  priceCents: number;
  compareAtCents?: number;
  stock: number;
  status: ProductStatus;
  badges: ProductBadge[];
  imageTone: string;
  imageUrl?: string;
  imageAlt?: string;
  seoTitle: string;
  seoDescription: string;
  variants: ProductVariant[];
  digitalDelivery: boolean;
  featured: boolean;
  popularity: number;
  createdAt: string;
}

export const categories: Category[] = [
  {
    id: 'cat-apparel',
    slug: 'apparel',
    name: 'Apparel',
    parentSlug: null,
    description: 'Soft layers, technical travel pieces, and seasonal capsules.',
  },
  {
    id: 'cat-home',
    slug: 'home',
    name: 'Home',
    parentSlug: null,
    description: 'Considered objects for slower mornings and calmer workspaces.',
  },
  {
    id: 'cat-accessories',
    slug: 'accessories',
    name: 'Accessories',
    parentSlug: null,
    description: 'Bags and organisers for markets, commutes and weekends away.',
  },
];

export const products: Product[] = [
  {
    id: 'prod-merino-wrap',
    slug: 'merino-travel-wrap',
    name: 'Merino travel wrap',
    categorySlug: 'apparel',
    description: 'A warm merino layer that folds down small enough for hand luggage.',
    priceCents: 12800,
    compareAtCents: 14800,
    stock: 18,
    status: 'active',
    badges: ['featured', 'sale'],
    imageTone: 'from-[var(--commerce-swatch-plum)] to-[var(--commerce-swatch-blush)]',
    seoTitle: 'Merino travel wrap | Velora',
    seoDescription: 'A warm, packable merino wrap in sand or ink.',
    variants: [
      { id: 'var-wrap-sand', label: 'Colour', option: 'Sand', priceCents: 12800, stock: 11 },
      { id: 'var-wrap-ink', label: 'Colour', option: 'Ink', priceCents: 13200, stock: 7 },
    ],
    digitalDelivery: false,
    featured: true,
    popularity: 92,
    createdAt: '2026-04-01T10:00:00.000Z',
  },
  {
    id: 'prod-pour-over',
    slug: 'ceramic-pour-over-set',
    name: 'Ceramic pour-over set',
    categorySlug: 'home',
    description: 'A ceramic dripper, a glass carafe and a cup, for two good coffees at a time.',
    priceCents: 8400,
    stock: 24,
    status: 'active',
    badges: ['featured'],
    imageTone: 'from-[var(--commerce-swatch-clay)] to-[var(--commerce-swatch-cream)]',
    seoTitle: 'Ceramic pour-over set | Velora',
    seoDescription: 'Ceramic dripper, glass carafe and cup in cream or charcoal.',
    variants: [
      { id: 'var-pour-cream', label: 'Finish', option: 'Cream', priceCents: 8400, stock: 13 },
      { id: 'var-pour-charcoal', label: 'Finish', option: 'Charcoal', priceCents: 8800, stock: 11 },
    ],
    digitalDelivery: false,
    featured: true,
    popularity: 88,
    createdAt: '2026-04-03T10:00:00.000Z',
  },
  {
    id: 'prod-market-tote',
    slug: 'linen-market-tote',
    name: 'Linen market tote',
    categorySlug: 'accessories',
    description: 'Heavy washed linen with long handles and room for a full weekly shop.',
    priceCents: 4200,
    stock: 41,
    status: 'active',
    badges: ['new'],
    imageTone: 'from-[var(--commerce-swatch-sage)] to-[var(--commerce-swatch-cream)]',
    seoTitle: 'Linen market tote | Velora',
    seoDescription: 'A roomy washed-linen tote in natural or moss.',
    variants: [
      { id: 'var-tote-natural', label: 'Colour', option: 'Natural', priceCents: 4200, stock: 23 },
      { id: 'var-tote-moss', label: 'Colour', option: 'Moss', priceCents: 4600, stock: 18 },
    ],
    digitalDelivery: false,
    featured: false,
    popularity: 76,
    createdAt: '2026-04-08T10:00:00.000Z',
  },
  {
    id: 'prod-desk-lamp',
    slug: 'glass-desk-lamp',
    name: 'Glass desk lamp',
    categorySlug: 'home',
    description: 'A domed glass shade on a weighted base, with a warm, dimmable light.',
    priceCents: 15600,
    stock: 7,
    status: 'active',
    badges: ['low_stock'],
    imageTone: 'from-[var(--commerce-swatch-amber)] to-[var(--commerce-swatch-cream)]',
    seoTitle: 'Glass desk lamp | Velora',
    seoDescription: 'A dimmable glass desk lamp in brass or smoked glass.',
    variants: [
      { id: 'var-lamp-brass', label: 'Finish', option: 'Brass', priceCents: 15600, stock: 4 },
      { id: 'var-lamp-smoke', label: 'Finish', option: 'Smoked glass', priceCents: 16400, stock: 3 },
    ],
    digitalDelivery: false,
    featured: false,
    popularity: 81,
    createdAt: '2026-04-10T10:00:00.000Z',
  },
  {
    id: 'prod-recipe-book',
    slug: 'slow-mornings-recipe-book',
    name: 'Slow mornings recipe book',
    categorySlug: 'home',
    description: 'Thirty breakfasts worth getting up for, as a digital download you can open as soon as you have paid.',
    priceCents: 2900,
    stock: 999,
    status: 'active',
    badges: ['new'],
    imageTone: 'from-[var(--commerce-swatch-indigo)] to-[var(--commerce-swatch-plum)]',
    seoTitle: 'Slow mornings recipe book | Velora',
    seoDescription: 'Thirty slow breakfast recipes as a digital download.',
    variants: [
      { id: 'var-recipes-pdf', label: 'Format', option: 'PDF', priceCents: 2900, stock: 999 },
      { id: 'var-recipes-bundle', label: 'Format', option: 'PDF + shopping lists', priceCents: 4900, stock: 999 },
    ],
    digitalDelivery: true,
    featured: false,
    popularity: 69,
    createdAt: '2026-04-13T10:00:00.000Z',
  },
  {
    id: 'prod-wool-cap',
    slug: 'structured-wool-cap',
    name: 'Structured wool cap',
    categorySlug: 'apparel',
    description: 'Structured wool that holds its shape in the rain, in two sizes.',
    priceCents: 6400,
    stock: 29,
    status: 'active',
    badges: [],
    imageTone: 'from-[var(--commerce-swatch-charcoal)] to-[var(--commerce-swatch-plum)]',
    seoTitle: 'Structured wool cap | Velora',
    seoDescription: 'A structured wool cap in two sizes.',
    variants: [
      { id: 'var-cap-s', label: 'Size', option: 'S/M', priceCents: 6400, stock: 15 },
      { id: 'var-cap-l', label: 'Size', option: 'L/XL', priceCents: 6400, stock: 14 },
    ],
    digitalDelivery: false,
    featured: false,
    popularity: 74,
    createdAt: '2026-04-16T10:00:00.000Z',
  },
  {
    id: 'prod-travel-organiser',
    slug: 'travel-organiser',
    name: 'Travel organiser',
    categorySlug: 'accessories',
    description: 'Keeps chargers, cables, pens and a passport in one zipped case.',
    priceCents: 5800,
    stock: 33,
    status: 'active',
    badges: [],
    imageTone: 'from-[var(--commerce-swatch-indigo)] to-[var(--commerce-swatch-blush)]',
    seoTitle: 'Travel organiser | Velora',
    seoDescription: 'A zipped travel organiser for cables, chargers and documents.',
    variants: [
      { id: 'var-organiser-plum', label: 'Colour', option: 'Plum', priceCents: 5800, stock: 19 },
      { id: 'var-organiser-stone', label: 'Colour', option: 'Stone', priceCents: 5800, stock: 14 },
    ],
    digitalDelivery: false,
    featured: false,
    popularity: 72,
    createdAt: '2026-04-06T10:00:00.000Z',
  },
];

export const reviews: ProductReview[] = [
  {
    id: 'rev-wrap-1',
    productSlug: 'merino-travel-wrap',
    author: 'Maya R.',
    rating: 5,
    body: 'Softer than I expected, and it kept me warm on an overnight flight.',
    status: 'approved',
  },
  {
    id: 'rev-pour-1',
    productSlug: 'ceramic-pour-over-set',
    author: 'Elliot S.',
    rating: 5,
    body: 'Makes two proper cups. The carafe is easy to clean too.',
    status: 'approved',
  },
  {
    id: 'rev-lamp-1',
    productSlug: 'glass-desk-lamp',
    author: 'Nora V.',
    rating: 4,
    body: 'Lovely warm light. The cable could be a little longer.',
    status: 'approved',
  },
];

export const relatedProducts: Record<string, string[]> = {
  'travel-organiser': ['merino-travel-wrap', 'linen-market-tote'],
  'merino-travel-wrap': ['structured-wool-cap', 'linen-market-tote'],
  'ceramic-pour-over-set': ['glass-desk-lamp', 'linen-market-tote'],
  'linen-market-tote': ['slow-mornings-recipe-book', 'merino-travel-wrap'],
  'glass-desk-lamp': ['ceramic-pour-over-set', 'slow-mornings-recipe-book'],
  'slow-mornings-recipe-book': ['linen-market-tote', 'ceramic-pour-over-set'],
  'structured-wool-cap': ['merino-travel-wrap', 'linen-market-tote'],
};

export function formatMoney(cents: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    // Whole prices stay short; anything with cents shows them, so totals always match the charge.
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

