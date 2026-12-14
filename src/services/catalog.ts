import { createClient } from "@/lib/supabase/server";

export type ProductSortOption = "newest" | "popular" | "price_asc" | "price_desc";

export interface ProductFilterParams {
  categorySlug?: string;
  brandSlug?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  inStockOnly?: boolean;
  featuredOnly?: boolean;
  sort?: ProductSortOption;
  page?: number;
  pageSize?: number;
}

export interface ProductVariantItem {
  id: string;
  sku: string;
  size: string | null;
  color_name_ar: string | null;
  color_name_en: string | null;
  color_hex: string | null;
  price_override: number | null;
  is_active: boolean;
  available_stock: number;
  low_stock_threshold: number;
}

export interface ProductImageItem {
  id: string;
  url: string;
  alt_ar: string | null;
  alt_en: string | null;
  display_order: number;
  is_primary: boolean;
}

export interface ProductListItem {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  short_description_ar: string | null;
  short_description_en: string | null;
  base_price: number;
  discount_price: number | null;
  effective_price: number;
  is_featured: boolean;
  popularity_score: number;
  created_at: string;
  category: {
    id: string;
    slug: string;
    name_ar: string;
    name_en: string;
  } | null;
  brand: {
    id: string;
    slug: string;
    name: string;
  } | null;
  images: ProductImageItem[];
  variants: ProductVariantItem[];
  total_stock: number;
}

export interface ProductReviewItem {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  is_verified_purchase: boolean;
  created_at: string;
  author_name: string;
}

export interface ProductDetail extends ProductListItem {
  description_ar: string | null;
  description_en: string | null;
  specifications: Record<string, string>;
  reviews: ProductReviewItem[];
}

export async function getActiveCategories() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name_ar, name_en, description_ar, description_en, image_url")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch categories: ${error.message}`);
  }

  return data ?? [];
}

export async function getActiveBrands() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("brands")
    .select("id, slug, name, logo_url")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch brands: ${error.message}`);
  }

  return data ?? [];
}

export async function getProducts(params: ProductFilterParams = {}): Promise<{
  items: ProductListItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const supabase = await createClient();
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(48, Math.max(1, params.pageSize ?? 12));

  let query = supabase
    .from("products")
    .select(
      `
      id,
      slug,
      name_ar,
      name_en,
      short_description_ar,
      short_description_en,
      base_price,
      discount_price,
      is_featured,
      popularity_score,
      created_at,
      category:categories!inner(id, slug, name_ar, name_en),
      brand:brands(id, slug, name),
      product_images(id, url, alt_ar, alt_en, display_order, is_primary),
      product_variants(
        id,
        sku,
        size,
        color_name_ar,
        color_name_en,
        color_hex,
        price_override,
        is_active,
        inventory(quantity, reserved_quantity, low_stock_threshold)
      )
    `
    )
    .eq("is_active", true);

  if (params.categorySlug) {
    query = query.eq("category.slug", params.categorySlug);
  }

  if (params.featuredOnly) {
    query = query.eq("is_featured", true);
  }

  if (params.q && params.q.trim().length > 0) {
    const term = params.q.trim();
    query = query.or(
      `name_ar.ilike.%${term}%,name_en.ilike.%${term}%,short_description_ar.ilike.%${term}%,short_description_en.ilike.%${term}%`
    );
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch products: ${error.message}`);
  }

  const normalized: ProductListItem[] = (data ?? []).map((row) => {
    const variants: ProductVariantItem[] = (row.product_variants ?? [])
      .filter((v) => v.is_active)
      .map((v) => {
        const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory;
        const qty = inv?.quantity ?? 0;
        const reserved = inv?.reserved_quantity ?? 0;
        return {
          id: v.id,
          sku: v.sku,
          size: v.size,
          color_name_ar: v.color_name_ar,
          color_name_en: v.color_name_en,
          color_hex: v.color_hex,
          price_override: v.price_override,
          is_active: v.is_active,
          available_stock: Math.max(0, qty - reserved),
          low_stock_threshold: inv?.low_stock_threshold ?? 5,
        };
      });

    const images: ProductImageItem[] = [...(row.product_images ?? [])].sort(
      (a, b) => a.display_order - b.display_order
    );

    const totalStock = variants.reduce((sum, v) => sum + v.available_stock, 0);
    const effectivePrice = row.discount_price ?? row.base_price;

    return {
      id: row.id,
      slug: row.slug,
      name_ar: row.name_ar,
      name_en: row.name_en,
      short_description_ar: row.short_description_ar,
      short_description_en: row.short_description_en,
      base_price: Number(row.base_price),
      discount_price:
        row.discount_price !== null ? Number(row.discount_price) : null,
      effective_price: Number(effectivePrice),
      is_featured: row.is_featured,
      popularity_score: row.popularity_score,
      created_at: row.created_at,
      category: Array.isArray(row.category)
        ? (row.category[0] ?? null)
        : row.category,
      brand: Array.isArray(row.brand) ? (row.brand[0] ?? null) : row.brand,
      images,
      variants,
      total_stock: totalStock,
    };
  });

  // Apply secondary filters (brand, price, size, color, availability)
  let filtered = normalized;

  if (params.brandSlug) {
    filtered = filtered.filter((p) => p.brand?.slug === params.brandSlug);
  }

  if (typeof params.minPrice === "number" && !Number.isNaN(params.minPrice)) {
    filtered = filtered.filter((p) => p.effective_price >= params.minPrice!);
  }

  if (typeof params.maxPrice === "number" && !Number.isNaN(params.maxPrice)) {
    filtered = filtered.filter((p) => p.effective_price <= params.maxPrice!);
  }

  if (params.size) {
    filtered = filtered.filter((p) =>
      p.variants.some((v) => v.size === params.size && v.available_stock > 0)
    );
  }

  if (params.color) {
    filtered = filtered.filter((p) =>
      p.variants.some(
        (v) => v.color_name_en === params.color && v.available_stock > 0
      )
    );
  }

  if (params.inStockOnly) {
    filtered = filtered.filter((p) => p.total_stock > 0);
  }

  // Sort
  const sort = params.sort ?? "newest";
  filtered.sort((a, b) => {
    if (sort === "popular") return b.popularity_score - a.popularity_score;
    if (sort === "price_asc") return a.effective_price - b.effective_price;
    if (sort === "price_desc") return b.effective_price - a.effective_price;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const offset = (page - 1) * pageSize;
  const items = filtered.slice(offset, offset + pageSize);

  return {
    items,
    totalCount,
    page,
    pageSize,
    totalPages,
  };
}

export async function getProductBySlug(
  slug: string
): Promise<ProductDetail | null> {
  const supabase = await createClient();

  const { data: row, error } = await supabase
    .from("products")
    .select(
      `
      id,
      slug,
      name_ar,
      name_en,
      short_description_ar,
      short_description_en,
      description_ar,
      description_en,
      specifications,
      base_price,
      discount_price,
      is_featured,
      popularity_score,
      created_at,
      category:categories(id, slug, name_ar, name_en),
      brand:brands(id, slug, name),
      product_images(id, url, alt_ar, alt_en, display_order, is_primary),
      product_variants(
        id,
        sku,
        size,
        color_name_ar,
        color_name_en,
        color_hex,
        price_override,
        is_active,
        inventory(quantity, reserved_quantity, low_stock_threshold)
      ),
      reviews(
        id,
        rating,
        title,
        comment,
        is_verified_purchase,
        is_approved,
        created_at,
        profile:profiles(full_name)
      )
    `
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch product: ${error.message}`);
  }

  if (!row) return null;

  const variants: ProductVariantItem[] = (row.product_variants ?? [])
    .filter((v) => v.is_active)
    .map((v) => {
      const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory;
      const qty = inv?.quantity ?? 0;
      const reserved = inv?.reserved_quantity ?? 0;
      return {
        id: v.id,
        sku: v.sku,
        size: v.size,
        color_name_ar: v.color_name_ar,
        color_name_en: v.color_name_en,
        color_hex: v.color_hex,
        price_override: v.price_override,
        is_active: v.is_active,
        available_stock: Math.max(0, qty - reserved),
        low_stock_threshold: inv?.low_stock_threshold ?? 5,
      };
    });

  const images: ProductImageItem[] = [...(row.product_images ?? [])].sort(
    (a, b) => a.display_order - b.display_order
  );

  const reviews: ProductReviewItem[] = (row.reviews ?? [])
    .filter((r) => r.is_approved)
    .map((r) => {
      const prof = Array.isArray(r.profile) ? r.profile[0] : r.profile;
      return {
        id: r.id,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        is_verified_purchase: r.is_verified_purchase,
        created_at: r.created_at,
        author_name: prof?.full_name?.trim() || "SPORTIVA Customer",
      };
    })
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

  const specsRecord: Record<string, string> = {};
  if (
    row.specifications &&
    typeof row.specifications === "object" &&
    !Array.isArray(row.specifications)
  ) {
    for (const [k, v] of Object.entries(row.specifications)) {
      if (v !== null && v !== undefined) {
        specsRecord[k] = String(v);
      }
    }
  }

  const totalStock = variants.reduce((sum, v) => sum + v.available_stock, 0);

  return {
    id: row.id,
    slug: row.slug,
    name_ar: row.name_ar,
    name_en: row.name_en,
    short_description_ar: row.short_description_ar,
    short_description_en: row.short_description_en,
    description_ar: row.description_ar,
    description_en: row.description_en,
    specifications: specsRecord,
    base_price: Number(row.base_price),
    discount_price:
      row.discount_price !== null ? Number(row.discount_price) : null,
    effective_price: Number(row.discount_price ?? row.base_price),
    is_featured: row.is_featured,
    popularity_score: row.popularity_score,
    created_at: row.created_at,
    category: Array.isArray(row.category)
      ? (row.category[0] ?? null)
      : row.category,
    brand: Array.isArray(row.brand) ? (row.brand[0] ?? null) : row.brand,
    images,
    variants,
    total_stock: totalStock,
    reviews,
  };
}

export async function getAvailableFilterOptions(): Promise<{
  sizes: string[];
  colors: { en: string; ar: string; hex: string | null }[];
}> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("product_variants")
    .select("size, color_name_en, color_name_ar, color_hex")
    .eq("is_active", true);

  const sizeSet = new Set<string>();
  const colorMap = new Map<string, { en: string; ar: string; hex: string | null }>();

  for (const v of data ?? []) {
    if (v.size) sizeSet.add(v.size);
    if (v.color_name_en && !colorMap.has(v.color_name_en)) {
      colorMap.set(v.color_name_en, {
        en: v.color_name_en,
        ar: v.color_name_ar ?? v.color_name_en,
        hex: v.color_hex,
      });
    }
  }

  return {
    sizes: Array.from(sizeSet),
    colors: Array.from(colorMap.values()),
  };
} 