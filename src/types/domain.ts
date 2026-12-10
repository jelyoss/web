export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: "ADMIN" | "CLIENT";
  height?: number | null;
  weight?: number | null;
  goal: "BULK" | "CUT" | "CONTEST_PREP";
}

export interface CoachingPackageDTO {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  price: number;
  durationWeeks: number;
  badge: string | null;
  features: string[];
  isHighlighted: boolean;
  sortOrder: number;
}

export interface ProductVariantDTO {
  id: string;
  productId: string;
  sku: string;
  flavor: string;
  weight: string;
  originalPrice: number;
  salePrice: number | null;
  stock: number;
  imageUrl: string | null;
  isDefault: boolean;
}

export interface ProductDTO {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  brand: string;
  subtitle: string | null;
  description: string;
  nutritionFacts: Record<string, string | number> | null;
  imageUrl: string;
  isFeatured: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  variants: ProductVariantDTO[];
}

export interface AchievementDTO {
  id: string;
  title: string;
  competition: string;
  category: string;
  rank: string;
  year: number;
  location: string | null;
  description: string;
  imageUrl: string;
  isFeatured: boolean;
  sortOrder: number;
}

export interface TestimonialDTO {
  id: string;
  clientName: string;
  programTitle: string;
  durationWeeks: number;
  startWeight: number;
  endWeight: number;
  bodyFatChange: string | null;
  quote: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  rating: number;
}

export interface CartItem {
  variantId: string;
  productId: string;
  productName: string;
  variantLabel: string;
  unitPrice: number;
  imageUrl: string;
  quantity: number;
  stock: number;
}
