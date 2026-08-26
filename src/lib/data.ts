export type Platform =
  | "Facebook"
  | "Instagram"
  | "X (Twitter)"
  | "LinkedIn"
  | "TikTok"
  | "Snapchat";

export interface Product {
  id: string;
  platform: Platform;
  title: string;
  description: string;
  price: number;
  stock: number;
  rating: number;
  reviews: number;
  badge?: string;
  features: string[];
  icon: string;
}

export const products: Product[] = [
  {
    id: "usa-facebook-0-100",
    platform: "Facebook",
    title: "USA Facebook · 0–100 friends · 2025/2026",
    description:
      "Fresh profiles with complete login details and page-creation access.",
    price: 1500,
    stock: 267,
    rating: 4.9,
    reviews: 126,
    badge: "Popular",
    features: [
      "Login email + password",
      "Full profile access",
      "Page creation enabled",
      "0–100 friends",
      "USA IP origin",
    ],
    icon: "f",
  },
  {
    id: "instagram-5-7yr-2fa",
    platform: "Instagram",
    title: "Instagram profile · 5–7 years · 2FA",
    description:
      "Aged starter profile with secure two-factor authentication details.",
    price: 3000,
    stock: 34,
    rating: 4.8,
    reviews: 89,
    badge: "Hot",
    features: [
      "Login credentials",
      "2FA backup codes",
      "5–7 year aged account",
      "Email access included",
      "Recovery info provided",
    ],
    icon: "◎",
  },
  {
    id: "x-starter-2024",
    platform: "X (Twitter)",
    title: "X account · 2024/2025 · Starter profile",
    description:
      "Clean starter account, supplied with login and recovery information.",
    price: 2400,
    stock: 63,
    rating: 4.7,
    reviews: 72,
    badge: "Best value",
    features: [
      "Login email + password",
      "Recovery email access",
      "Clean history",
      "2024/2025 created",
      "Starter profile",
    ],
    icon: "𝕏",
  },
  {
    id: "linkedin-starter",
    platform: "LinkedIn",
    title: "LinkedIn profile · Complete starter setup",
    description:
      "Professional profile with a clean dashboard and complete access.",
    price: 5500,
    stock: 18,
    rating: 4.9,
    reviews: 51,
    badge: "Verified",
    features: [
      "Full profile access",
      "Clean dashboard",
      "Professional setup",
      "Email + password",
      "Recovery details",
    ],
    icon: "in",
  },
  {
    id: "facebook-aged-1000",
    platform: "Facebook",
    title: "USA Facebook · 500–1K friends · Aged 2020+",
    description:
      "Established profiles with existing friend networks and marketplace access.",
    price: 4500,
    stock: 42,
    rating: 4.8,
    reviews: 64,
    features: [
      "500–1K friends",
      "Marketplace enabled",
      "Aged since 2020+",
      "Full login details",
      "Page & group access",
    ],
    icon: "f",
  },
  {
    id: "instagram-10yr",
    platform: "Instagram",
    title: "Instagram profile · 10+ years · Verified email",
    description:
      "Premium aged account with verified email and organic-looking history.",
    price: 6000,
    stock: 12,
    rating: 4.9,
    reviews: 38,
    badge: "Premium",
    features: [
      "10+ year aged account",
      "Verified email",
      "Organic post history",
      "Full credentials",
      "Recovery options",
    ],
    icon: "◎",
  },
  {
    id: "tiktok-starter",
    platform: "TikTok",
    title: "TikTok account · Starter · 2024/2025",
    description:
      "Clean TikTok profile ready for content creation and growth.",
    price: 2000,
    stock: 55,
    rating: 4.6,
    reviews: 47,
    features: [
      "Login credentials",
      "Clean account",
      "2024/2025 created",
      "Email access",
      "No violations",
    ],
    icon: "♪",
  },
  {
    id: "snapchat-starter",
    platform: "Snapchat",
    title: "Snapchat account · Aged · Verified",
    description:
      "Verified Snapchat account with clean snap score and history.",
    price: 1800,
    stock: 29,
    rating: 4.5,
    reviews: 33,
    features: [
      "Login details",
      "Verified account",
      "Clean snap score",
      "Email access",
      "Recovery info",
    ],
    icon: "◉",
  },
];

export interface CoinPackage {
  id: string;
  coins: number;
  price: number; // in NGN
  bonus?: number;
  popular?: boolean;
}

export const coinPackages: CoinPackage[] = [
  {
    id: "starter",
    coins: 1000,
    price: 1000,
  },
  {
    id: "basic",
    coins: 2500,
    price: 2500,
  },
  {
    id: "standard",
    coins: 5000,
    price: 5000,
    bonus: 250,
    popular: true,
  },
  {
    id: "premium",
    coins: 10000,
    price: 10000,
    bonus: 750,
  },
  {
    id: "whale",
    coins: 25000,
    price: 25000,
    bonus: 2500,
  },
  {
    id: "custom",
    coins: 0,
    price: 0,
  },
];

export const platformMeta: Record<
  Platform,
  { icon: string; color: string; productCount: number }
> = {
  Facebook: { icon: "f", color: "#1877F2", productCount: 5 },
  Instagram: { icon: "◎", color: "#E4405F", productCount: 4 },
  "X (Twitter)": { icon: "𝕏", color: "#000000", productCount: 4 },
  LinkedIn: { icon: "in", color: "#0A66C2", productCount: 3 },
  TikTok: { icon: "♪", color: "#000000", productCount: 3 },
  Snapchat: { icon: "◉", color: "#FFFC00", productCount: 2 },
};

export const faqs = [
  {
    q: "How will I receive my account?",
    a: "Your account login and available recovery details are delivered to your customer dashboard after payment confirmation.",
  },
  {
    q: "How fast is delivery?",
    a: "Most orders are delivered automatically within a few minutes. If an order needs review, our team will contact you.",
  },
  {
    q: "What comes with each log?",
    a: "Each product page lists exactly what is included, such as login details, email access, 2FA information and account age.",
  },
  {
    q: "Can I contact support before buying?",
    a: "Yes. Tap the WhatsApp button to ask our team about any listing before you place your order.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept bank transfers, cryptocurrency, and card payments through our secure checkout system.",
  },
  {
    q: "Do you offer refunds?",
    a: "If an account doesn't work as described, contact support within 24 hours and we'll replace it or issue a refund.",
  },
];

export const testimonials = [
  {
    name: "Tobi O.",
    location: "Lagos",
    initials: "TO",
    rating: 5,
    text: "I don buy three times now and delivery no dey waste time. The last Instagram log landed in my dashboard almost immediately. Clean service.",
  },
  {
    name: "Chidi M.",
    location: "Abuja",
    initials: "CM",
    rating: 5,
    text: "Facebook log came with everything — login, email access, even the recovery codes. No wahala at all. Will definitely buy again.",
  },
  {
    name: "Aisha K.",
    location: "Port Harcourt",
    initials: "AK",
    rating: 5,
    text: "Was skeptical at first but the LinkedIn profile I got was legit. Clean dashboard, professional setup. Support responded fast on WhatsApp too.",
  },
  {
    name: "Emeka D.",
    location: "Enugu",
    initials: "ED",
    rating: 4,
    text: "Bought a TikTok account for my business page. It came in under 3 minutes. Only wish there were more aged options available.",
  },
];
