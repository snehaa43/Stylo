import { apiFetch } from "@/lib/api/http-client";
import { isMockModeEnabled } from "@/lib/config/flags";
import { getMockStore } from "@/lib/mocks/store";
import type {
  WardrobeItemCreateInput,
  WardrobeItemUpdateInput,
} from "@/lib/validations/wardrobe";
import type {
  ClothingAnalysisResult,
  PaginatedResult,
  WardrobeCategory,
  WardrobeItem,
  WardrobeStatus,
} from "@/types/domain";

export interface WardrobeListFilters {
  search?: string;
  category?: WardrobeCategory | "all";
  status?: WardrobeStatus | "all";
  favoritesOnly?: boolean;
  page?: number;
  pageSize?: number;
}

export interface WardrobeService {
  listItems(filters?: WardrobeListFilters): Promise<PaginatedResult<WardrobeItem>>;
  getItem(id: string): Promise<WardrobeItem | null>;
  analyzeImage(file: File | null, hintName?: string): Promise<ClothingAnalysisResult>;
  createItem(input: WardrobeItemCreateInput): Promise<WardrobeItem>;
  updateItem(id: string, input: WardrobeItemUpdateInput): Promise<WardrobeItem>;
  deleteItem(id: string): Promise<void>;
}

const mockWardrobeService: WardrobeService = {
  async listItems(filters = {}) {
    const store = getMockStore();
    const {
      search = "",
      category = "all",
      status = "all",
      favoritesOnly = false,
      page = 1,
      pageSize = 12,
    } = filters;

    const query = search.trim().toLowerCase();
    const filtered = store.wardrobe.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (status !== "all" && item.status !== status) return false;
      if (favoritesOnly && !item.isFavorite) return false;
      if (query) {
        const haystack = [
          item.name,
          item.category,
          item.subcategory ?? "",
          item.color,
          item.pattern ?? "",
          item.style ?? "",
          ...item.occasions,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const start = (page - 1) * pageSize;
    const paged = filtered.slice(start, start + pageSize);

    return {
      items: paged,
      page,
      pageSize,
      total: filtered.length,
      hasMore: start + paged.length < filtered.length,
    };
  },

  async getItem(id) {
    const store = getMockStore();
    return store.wardrobe.find((item) => item.id === id) ?? null;
  },

  async analyzeImage(file, hintName) {
    const lower = (file?.name ?? hintName ?? "").toLowerCase();
    if (lower.includes("kurti") || lower.includes("kurta")) {
      return {
        name: lower.includes("kurti") ? "Cotton Printed Kurti" : "Classic Cotton Kurta",
        category: lower.includes("kurti") ? "kurti" : "kurta",
        subcategory: lower.includes("kurti") ? "straight kurti" : "everyday kurta",
        color: "ivory",
        pattern: "subtle woven",
        style: "indo_western",
        fit: "regular",
        occasions: ["college", "traditional_day", "casual"],
        confidence: "medium",
        notes:
          "Sample AI preview: verify fabric color and occasion tags before saving.",
        imagePath: "/images/wardrobe/black-kurti.svg",
        imageUrl: "/images/wardrobe/black-kurti.svg",
      };
    }

    if (lower.includes("saree")) {
      return {
        name: "Pastel Linen Saree",
        category: "saree",
        subcategory: "handloom saree",
        color: "pastel_blush",
        pattern: "zari border",
        style: "ethnic_traditional",
        fit: "flowy",
        occasions: ["festive", "wedding", "traditional_day"],
        confidence: "medium",
        notes:
          "Sample AI preview: confirm weave details and occasion suitability.",
        imagePath: "/images/wardrobe/pastel-saree.svg",
        imageUrl: "/images/wardrobe/pastel-saree.svg",
      };
    }

    return {
      name: hintName?.trim() || "Relaxed Cotton Shirt",
      category: "tops",
      subcategory: "shirt",
      color: "ivory",
      pattern: "solid",
      style: "minimal",
      fit: "relaxed",
      occasions: ["college", "office", "casual"],
      confidence: "medium",
      notes:
        "Sample AI preview (mock mode): every detected field below is editable before saving.",
      imagePath: "/images/wardrobe/ivory-linen-shirt.svg",
      imageUrl: "/images/wardrobe/ivory-linen-shirt.svg",
    };
  },

  async createItem(input) {
    const store = getMockStore();
    const imageUrl = input.imagePath.startsWith("/")
      ? input.imagePath
      : "/images/wardrobe/ivory-linen-shirt.svg";
    const newItem: WardrobeItem = {
      id: `wardrobe-item-${Date.now()}`,
      userId: store.styleProfile.userId,
      name: input.name,
      category: input.category,
      subcategory: input.subcategory ?? null,
      color: input.color,
      pattern: input.pattern ?? null,
      style: input.style ?? null,
      fit: input.fit ?? null,
      occasions: input.occasions ?? [],
      imagePath: input.imagePath,
      imageUrl,
      status: input.status ?? "available",
      isFavorite: input.isFavorite ?? false,
      price: input.price ?? null,
      currency: input.currency ?? "INR",
      metadata: input.metadata ?? {},
      createdAt: new Date().toISOString(),
    };
    store.wardrobe.unshift(newItem);
    return newItem;
  },

  async updateItem(id, input) {
    const store = getMockStore();
    const idx = store.wardrobe.findIndex((item) => item.id === id);
    if (idx === -1) {
      throw new Error("Wardrobe item not found.");
    }
    const existing = store.wardrobe[idx]!;
    const updated: WardrobeItem = {
      ...existing,
      name: input.name ?? existing.name,
      category: input.category ?? existing.category,
      subcategory:
        input.subcategory !== undefined ? input.subcategory : existing.subcategory,
      color: input.color ?? existing.color,
      pattern: input.pattern !== undefined ? input.pattern : existing.pattern,
      style: input.style !== undefined ? input.style : existing.style,
      fit: input.fit !== undefined ? input.fit : existing.fit,
      occasions: input.occasions ?? existing.occasions,
      status: input.status ?? existing.status,
      isFavorite: input.isFavorite ?? existing.isFavorite,
      price: input.price !== undefined ? input.price : existing.price,
      currency: input.currency ?? existing.currency,
    };
    store.wardrobe[idx] = updated;
    return updated;
  },

  async deleteItem(id) {
    const store = getMockStore();
    store.wardrobe = store.wardrobe.filter((item) => item.id !== id);
  },
};

const httpWardrobeService: WardrobeService = {
  async listItems(filters = {}) {
    const qs = new URLSearchParams();
    if (filters.search) qs.set("search", filters.search);
    if (filters.category && filters.category !== "all")
      qs.set("category", filters.category);
    if (filters.status && filters.status !== "all")
      qs.set("status", filters.status);
    if (filters.favoritesOnly) qs.set("favoritesOnly", "true");
    if (filters.page) qs.set("page", String(filters.page));
    if (filters.pageSize) qs.set("pageSize", String(filters.pageSize));
    const query = qs.toString();
    return apiFetch<PaginatedResult<WardrobeItem>>(
      `/api/wardrobe${query ? `?${query}` : ""}`
    );
  },
  async getItem(id) {
    try {
      return await apiFetch<WardrobeItem>(
        `/api/wardrobe/${encodeURIComponent(id)}`
      );
    } catch {
      return null;
    }
  },
  async analyzeImage(file, hintName) {
    if (!file) {
      throw new Error("Please select a JPG, PNG, or WebP clothing photo first.");
    }
    const formData = new FormData();
    formData.append("file", file);
    if (hintName) formData.append("hintName", hintName);
    return apiFetch<ClothingAnalysisResult>("/api/wardrobe/analyze", {
      method: "POST",
      body: formData,
    });
  },
  async createItem(input) {
    return apiFetch<WardrobeItem>("/api/wardrobe", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  async updateItem(id, input) {
    return apiFetch<WardrobeItem>(`/api/wardrobe/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  async deleteItem(id) {
    await apiFetch<{ deleted: boolean }>(
      `/api/wardrobe/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },
};

export function getWardrobeService(): WardrobeService {
  return isMockModeEnabled() ? mockWardrobeService : httpWardrobeService;
}
