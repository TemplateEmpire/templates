export type ProductTone = "champagne" | "ivory" | "rose" | "obsidian";

export interface Product {
  slug: string;
  name: string;
  category: string;
  eyebrow: string;
  price: string;
  tone: ProductTone;
  capsule: string;
  description: string;
  notes: string[];
  highlights: string[];
}

export const products: Product[] = [
  {
    slug: "column-wool-coat",
    name: "Column Wool Coat",
    category: "Outerwear",
    eyebrow: "Drop 01",
    price: "$1,480",
    tone: "obsidian",
    capsule: "Core Edit",
    description:
      "A long clean-lined coat in double-faced wool with a hidden placket, easy volume, and a sharp everyday drape.",
    notes: ["Double-faced wool", "Hidden front placket", "Relaxed structured shoulder"],
    highlights: ["Fully lined in viscose twill", "Two hidden inside pockets", "Dry clean only"],
  },
  {
    slug: "liquid-satin-dress",
    name: "Liquid Satin Dress",
    category: "Dresses",
    eyebrow: "Drop 02",
    price: "$1,160",
    tone: "champagne",
    capsule: "After Dark",
    description:
      "A fluid satin column with a clean neckline, low back, and enough structure to feel dressed without looking formal.",
    notes: ["Fluid satin finish", "Bias-cut line", "Soft back drape"],
    highlights: ["Cut on the bias", "Adjustable straps", "Dry clean only"],
  },
  {
    slug: "studio-tailored-suit",
    name: "Studio Tailored Suit",
    category: "Tailoring",
    eyebrow: "Drop 03",
    price: "$1,920",
    tone: "ivory",
    capsule: "Soft Tailoring",
    description:
      "A relaxed ivory suit with a longer jacket, softened shoulder, and straight trouser made for day-to-night city wear.",
    notes: ["Half-canvas construction", "Straight trouser leg", "Tonal horn buttons"],
    highlights: ["Half-canvas jacket", "Unfinished trouser hem", "Sold as a set"],
  },
  {
    slug: "arc-mini-bag",
    name: "Arc Mini Bag",
    category: "Accessories",
    eyebrow: "Drop 04",
    price: "$780",
    tone: "rose",
    capsule: "Daily Carry",
    description:
      "A compact leather bag with a curved top handle, zipped core, and polished hardware, sized for every day.",
    notes: ["Smooth calf leather", "Zip-top closure", "Detachable crossbody strap"],
    highlights: ["Dust bag included", "Fits a phone and cards", "Strap adjusts to 120 cm"],
  },
];

export const lookbookScenes = [
  {
    title: "Spring 26",
    subtitle: "Satin in morning light",
    description:
      "The Liquid Satin Dress worn plain, with flat sandals and nothing else. Bias-cut satin does most of the work.",
    tone: "champagne" as const,
  },
  {
    title: "Spring 26",
    subtitle: "The coat, buttoned",
    description:
      "Double-faced wool over a fine knit. The shoulder is soft, the line is long, and the hem stops just below the knee.",
    tone: "obsidian" as const,
  },
  {
    title: "Spring 26",
    subtitle: "One small bag",
    description:
      "The Arc Mini Bag, carried by hand. Smooth calf leather, a curved handle, and room for what you need.",
    tone: "rose" as const,
  },
];

export const cartItems = [
  {
    name: "Column Wool Coat",
    size: "EU 38",
    price: "$1,480",
    tone: "obsidian" as const,
  },
  {
    name: "Arc Mini Bag",
    size: "One Size",
    price: "$780",
    tone: "rose" as const,
  },
];

export const accountOrders = [
  {
    id: "AR-2048",
    status: "Preparing shipment",
    total: "$1,920",
    item: "Studio Tailored Suit",
  },
  {
    id: "AR-1988",
    status: "Delivered",
    total: "$780",
    item: "Arc Mini Bag",
  },
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}
