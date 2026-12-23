import { apiFetch } from "@/lib/api/http-client";
import { isMockModeEnabled } from "@/lib/config/flags";
import { getMockStore } from "@/lib/mocks/store";
import type { SmartBuyAnalyzeInput } from "@/lib/validations/smart-buy";
import type {
  ShoppingDecision,
  ShoppingItem,
  SmartBuyReport,
} from "@/types/domain";

export interface SmartBuyService {
  listShoppingItems(): Promise<ShoppingItem[]>;
  analyzeProduct(
    input: SmartBuyAnalyzeInput,
    file?: File | null
  ): Promise<ShoppingItem>;
  updateDecision(id: string, status: ShoppingDecision): Promise<ShoppingItem>;
  deleteShoppingItem(id: string): Promise<void>;
}

const mockSmartBuyService: SmartBuyService = {
  async listShoppingItems() {
    const store = getMockStore();
    return [...store.shoppingItems];
  },

  async analyzeProduct(input) {
    const store = getMockStore();
    const category = input.categoryHint ?? "tops";
    const color = input.colorHint?.trim().toLowerCase() || "neutral";
    const budget = store.userBudget;
    const price = input.price ?? null;

    const duplicates = store.wardrobe
      .filter(
        (w) =>
          w.category === category &&
          (w.color.toLowerCase() === color ||
            w.name.toLowerCase().includes(input.productName.toLowerCase().split(" ")[0] ?? ""))
      )
      .slice(0, 3)
      .map((w) => ({
        itemId: w.id,
        itemName: w.name,
        reason: `Same category (${w.category}) and similar ${w.color} color family.`,
        imageUrl: w.imageUrl,
      }));

    const complementary = store.wardrobe.filter(
      (w) => w.status === "available" && w.category !== category
    );
    const unlocked = Math.min(complementary.length, 6);

    const withinBudget =
      budget !== null && price !== null ? price <= budget : null;

    const budgetSummary =
      price === null
        ? "No price was entered, so budget impact was not calculated (Stylo never invents product prices)."
        : budget === null
          ? `Entered price is ${input.currency} ${price.toLocaleString()}. Set an optional clothing budget on your Profile to compare against your budget.`
          : withinBudget
            ? `At ${input.currency} ${price.toLocaleString()}, this is within your stated ${input.currency} ${budget.toLocaleString()} budget (${Math.round((price / budget) * 100)}%).`
            : `At ${input.currency} ${price.toLocaleString()}, this exceeds your stated ${input.currency} ${budget.toLocaleString()} budget.`;

    const report: SmartBuyReport = {
      productName: input.productName,
      detectedAttributes: {
        category,
        color,
        pattern: "solid",
        style: "minimal",
      },
      possibleDuplicates: duplicates,
      estimatedCombinationsUnlocked: unlocked,
      combinationExamples: complementary
        .slice(0, 3)
        .map((c) => `${input.productName} + ${c.name}`),
      budgetAssessment: {
        userBudget: budget,
        itemPrice: price,
        currency: input.currency,
        withinBudget,
        summary: budgetSummary,
      },
      reasoning:
        duplicates.length > 0
          ? `You already own ${duplicates.length} similar piece(s) in this category. Unless you need a replacement, existing items may cover similar outfits.`
          : `No close duplicate was found in your recorded wardrobe, and this piece could pair with an estimated ${unlocked} existing items.`,
      disclaimer:
        "Price and product details come strictly from your input. Compatibility estimates are guidance rather than a guaranteed purchase outcome.",
    };

    const created: ShoppingItem = {
      id: `shop-${Date.now()}`,
      userId: store.styleProfile.userId,
      name: input.productName,
      imagePath: input.imagePath || "/images/wardrobe/product-tote.svg",
      imageUrl: input.imagePath || "/images/wardrobe/product-tote.svg",
      price,
      currency: input.currency,
      report,
      status: "undecided",
      createdAt: new Date().toISOString(),
    };
    store.shoppingItems.unshift(created);
    return created;
  },

  async updateDecision(id, status) {
    const store = getMockStore();
    const item = store.shoppingItems.find((s) => s.id === id);
    if (!item) throw new Error("Shopping item not found.");
    item.status = status;
    return { ...item };
  },

  async deleteShoppingItem(id) {
    const store = getMockStore();
    store.shoppingItems = store.shoppingItems.filter((s) => s.id !== id);
  },
};

const httpSmartBuyService: SmartBuyService = {
  async listShoppingItems() {
    return apiFetch<ShoppingItem[]>("/api/smart-buy");
  },
  async analyzeProduct(input, file) {
    if (file) {
      const formData = new FormData();
      formData.append("productName", input.productName);
      if (input.categoryHint) formData.append("categoryHint", input.categoryHint);
      if (input.colorHint) formData.append("colorHint", input.colorHint);
      if (input.price !== null && input.price !== undefined) {
        formData.append("price", String(input.price));
      }
      formData.append("currency", input.currency ?? "INR");
      if (input.notes) formData.append("notes", input.notes);
      formData.append("file", file);
      return apiFetch<ShoppingItem>("/api/smart-buy/analyze", {
        method: "POST",
        body: formData,
      });
    }
    return apiFetch<ShoppingItem>("/api/smart-buy/analyze", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  async updateDecision(id, status) {
    return apiFetch<ShoppingItem>("/api/smart-buy", {
      method: "PATCH",
      body: JSON.stringify({ id, status }),
    });
  },
  async deleteShoppingItem(id) {
    await apiFetch<{ deleted: boolean }>(
      `/api/smart-buy?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },
};

export function getSmartBuyService(): SmartBuyService {
  return isMockModeEnabled() ? mockSmartBuyService : httpSmartBuyService;
}
