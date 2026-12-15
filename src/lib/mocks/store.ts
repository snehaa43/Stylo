import type {
  ChatMessage,
  ChatSession,
  InspirationCard,
  Outfit,
  OutfitCalendarEntry,
  OutfitFeedbackRecord,
  OutfitHistoryEntry,
  ShoppingItem,
  StylePreferenceSignal,
  StyleProfile,
  WardrobeItem,
} from "@/types/domain";

const MOCK_USER_ID = "00000000-0000-4000-8000-000000000001";

export const INSPIRATION_CARDS: InspirationCard[] = [
  {
    id: "insp-1",
    title: "Breathable College Minimal",
    style: "minimal",
    occasion: "college",
    colors: ["ivory", "indigo", "white"],
    fit: "relaxed",
    description:
      "Ivory linen shirt paired with straight indigo denim and minimal sneakers for warm campus commutes.",
    imageUrl: "/images/wardrobe/ivory-linen-shirt.svg",
    culturalContext: "global",
  },
  {
    id: "insp-2",
    title: "Indo-Western Kurti & Denim",
    style: "indo_western",
    occasion: "college",
    colors: ["black", "indigo"],
    fit: "regular",
    description:
      "Everyday black cotton kurti styled with straight jeans and light silver accents.",
    imageUrl: "/images/wardrobe/black-kurti.svg",
    culturalContext: "indo_western",
  },
  {
    id: "insp-3",
    title: "Soft Pastel Festive Drape",
    style: "ethnic_traditional",
    occasion: "festive",
    colors: ["pastel_blush", "ivory"],
    fit: "flowy",
    description:
      "Pastel blush linen saree with understated zari border for daytime festivals and college traditional days.",
    imageUrl: "/images/wardrobe/pastel-saree.svg",
    culturalContext: "indian",
  },
  {
    id: "insp-4",
    title: "Smart-Casual Internship Layer",
    style: "smart_casual",
    occasion: "office",
    colors: ["olive", "ivory", "beige"],
    fit: "tailored",
    description:
      "Structured olive overshirt layered over an ivory shirt with tailored beige chinos.",
    imageUrl: "/images/wardrobe/olive-overshirt.svg",
    culturalContext: "global",
  },
  {
    id: "insp-5",
    title: "Festive Mustard Kurta Ensemble",
    style: "ethnic_traditional",
    occasion: "wedding",
    colors: ["mustard", "beige"],
    fit: "regular",
    description:
      "Warm mustard cotton-silk kurta paired with neutral trousers for family celebrations and sangeet evenings.",
    imageUrl: "/images/wardrobe/festive-kurta.svg",
    culturalContext: "indian",
  },
];

function createInitialWardrobe(): WardrobeItem[] {
  return [
    {
      id: "wardrobe-item-1",
      userId: MOCK_USER_ID,
      name: "Ivory Linen Shirt",
      category: "tops",
      subcategory: "button-down shirt",
      color: "ivory",
      pattern: "solid",
      style: "minimal",
      fit: "relaxed",
      occasions: ["college", "office", "casual", "internship"],
      imagePath: "/images/wardrobe/ivory-linen-shirt.svg",
      imageUrl: "/images/wardrobe/ivory-linen-shirt.svg",
      status: "available",
      isFavorite: true,
      price: 1899,
      currency: "INR",
      metadata: { fabric: "linen", sample: true },
      createdAt: "2026-12-01T09:00:00.000Z",
    },
    {
      id: "wardrobe-item-2",
      userId: MOCK_USER_ID,
      name: "Black Cotton Kurti",
      category: "kurti",
      subcategory: "straight kurti",
      color: "black",
      pattern: "minimal embroidery",
      style: "indo_western",
      fit: "regular",
      occasions: ["college", "casual", "traditional_day", "office"],
      imagePath: "/images/wardrobe/black-kurti.svg",
      imageUrl: "/images/wardrobe/black-kurti.svg",
      status: "available",
      isFavorite: true,
      price: 1299,
      currency: "INR",
      metadata: { fabric: "cotton", sample: true },
      createdAt: "2026-12-02T10:30:00.000Z",
    },
    {
      id: "wardrobe-item-3",
      userId: MOCK_USER_ID,
      name: "Indigo Straight Jeans",
      category: "bottoms",
      subcategory: "jeans",
      color: "indigo",
      pattern: "solid",
      style: "casual",
      fit: "regular",
      occasions: ["college", "casual", "travel", "date"],
      imagePath: "/images/wardrobe/indigo-straight-jeans.svg",
      imageUrl: "/images/wardrobe/indigo-straight-jeans.svg",
      status: "available",
      isFavorite: true,
      price: 2499,
      currency: "INR",
      metadata: { fabric: "denim", sample: true },
      createdAt: "2026-12-03T11:15:00.000Z",
    },
    {
      id: "wardrobe-item-4",
      userId: MOCK_USER_ID,
      name: "Warm Beige Chinos",
      category: "bottoms",
      subcategory: "chinos",
      color: "beige",
      pattern: "solid",
      style: "smart_casual",
      fit: "tailored",
      occasions: ["office", "internship", "college", "date"],
      imagePath: "/images/wardrobe/beige-chinos.svg",
      imageUrl: "/images/wardrobe/beige-chinos.svg",
      status: "available",
      isFavorite: false,
      price: 2199,
      currency: "INR",
      metadata: { fabric: "cotton twill", sample: true },
      createdAt: "2026-12-04T08:45:00.000Z",
    },
    {
      id: "wardrobe-item-5",
      userId: MOCK_USER_ID,
      name: "Minimal White Sneakers",
      category: "footwear",
      subcategory: "sneakers",
      color: "white",
      pattern: "solid",
      style: "minimal",
      fit: "regular",
      occasions: ["college", "casual", "travel", "internship"],
      imagePath: "/images/wardrobe/white-sneakers.svg",
      imageUrl: "/images/wardrobe/white-sneakers.svg",
      status: "available",
      isFavorite: true,
      price: 2999,
      currency: "INR",
      metadata: { sample: true },
      createdAt: "2026-12-05T14:20:00.000Z",
    },
    {
      id: "wardrobe-item-6",
      userId: MOCK_USER_ID,
      name: "Olive Structured Overshirt",
      category: "outerwear",
      subcategory: "overshirt",
      color: "olive",
      pattern: "solid",
      style: "smart_casual",
      fit: "relaxed",
      occasions: ["college", "office", "travel", "casual"],
      imagePath: "/images/wardrobe/olive-overshirt.svg",
      imageUrl: "/images/wardrobe/olive-overshirt.svg",
      status: "in_laundry",
      isFavorite: false,
      price: 2699,
      currency: "INR",
      metadata: { sample: true },
      createdAt: "2026-12-06T16:10:00.000Z",
    },
    {
      id: "wardrobe-item-7",
      userId: MOCK_USER_ID,
      name: "Pastel Blush Linen Saree",
      category: "saree",
      subcategory: "linen saree",
      color: "pastel_blush",
      pattern: "zari border",
      style: "ethnic_traditional",
      fit: "flowy",
      occasions: ["festive", "wedding", "traditional_day"],
      imagePath: "/images/wardrobe/pastel-saree.svg",
      imageUrl: "/images/wardrobe/pastel-saree.svg",
      status: "available",
      isFavorite: true,
      price: 4200,
      currency: "INR",
      metadata: { fabric: "linen blend", sample: true },
      createdAt: "2026-12-07T12:00:00.000Z",
    },
    {
      id: "wardrobe-item-8",
      userId: MOCK_USER_ID,
      name: "Mustard Festive Kurta",
      category: "kurta",
      subcategory: "festive kurta",
      color: "mustard",
      pattern: "textured weave",
      style: "ethnic_traditional",
      fit: "regular",
      occasions: ["festive", "wedding", "traditional_day"],
      imagePath: "/images/wardrobe/festive-kurta.svg",
      imageUrl: "/images/wardrobe/festive-kurta.svg",
      status: "available",
      isFavorite: false,
      price: 2450,
      currency: "INR",
      metadata: { fabric: "cotton silk", sample: true },
      createdAt: "2026-12-08T17:40:00.000Z",
    },
  ];
}

export interface MockStoreState {
  styleProfile: StyleProfile;
  signals: StylePreferenceSignal[];
  wardrobe: WardrobeItem[];
  outfits: Outfit[];
  feedback: OutfitFeedbackRecord[];
  history: OutfitHistoryEntry[];
  calendar: OutfitCalendarEntry[];
  shoppingItems: ShoppingItem[];
  chatSessions: ChatSession[];
  chatMessages: Record<string, ChatMessage[]>;
  userBudget: number | null;
}

function createInitialStore(): MockStoreState {
  const wardrobe = createInitialWardrobe();
  const byId = (id: string) => wardrobe.find((w) => w.id === id)!;

  const sampleOutfit1: Outfit = {
    id: "outfit-sample-1",
    userId: MOCK_USER_ID,
    name: "Minimal College Look",
    occasion: "college",
    style: "minimal",
    explanation:
      "The breathable ivory linen shirt balances the structured indigo straight jeans, while minimal white sneakers keep it practical for an all-day campus commute.",
    stylingTip: "Roll the sleeves to mid-forearm and add a simple canvas tote.",
    contextUsed: {
      occasion: "college",
      style: "minimal",
      weather: null,
      weatherSource: null,
      comfort: "breathable_fabrics",
      commute: "walking / public transit",
    },
    isSaved: true,
    items: [
      {
        id: "oi-1",
        outfitId: "outfit-sample-1",
        wardrobeItemId: "wardrobe-item-1",
        position: 0,
        item: byId("wardrobe-item-1"),
      },
      {
        id: "oi-2",
        outfitId: "outfit-sample-1",
        wardrobeItemId: "wardrobe-item-3",
        position: 1,
        item: byId("wardrobe-item-3"),
      },
      {
        id: "oi-3",
        outfitId: "outfit-sample-1",
        wardrobeItemId: "wardrobe-item-5",
        position: 2,
        item: byId("wardrobe-item-5"),
      },
    ],
    feedback: "like",
    createdAt: "2026-12-10T08:00:00.000Z",
  };

  const sampleOutfit2: Outfit = {
    id: "outfit-sample-2",
    userId: MOCK_USER_ID,
    name: "Indo-Western Everyday Kurti",
    occasion: "college",
    style: "indo_western",
    explanation:
      "Pairing the black cotton kurti with straight indigo jeans creates an easy Indo-western silhouette suited for classes and casual outings.",
    stylingTip: "Pair with oxidized studs or a sleek watch if you have one.",
    contextUsed: {
      occasion: "college",
      style: "indo_western",
      weather: null,
      weatherSource: null,
      comfort: "easy_commute",
    },
    isSaved: true,
    items: [
      {
        id: "oi-4",
        outfitId: "outfit-sample-2",
        wardrobeItemId: "wardrobe-item-2",
        position: 0,
        item: byId("wardrobe-item-2"),
      },
      {
        id: "oi-5",
        outfitId: "outfit-sample-2",
        wardrobeItemId: "wardrobe-item-3",
        position: 1,
        item: byId("wardrobe-item-3"),
      },
      {
        id: "oi-6",
        outfitId: "outfit-sample-2",
        wardrobeItemId: "wardrobe-item-5",
        position: 2,
        item: byId("wardrobe-item-5"),
      },
    ],
    feedback: null,
    createdAt: "2026-12-11T09:15:00.000Z",
  };

  return {
    styleProfile: {
      id: "style-profile-1",
      userId: MOCK_USER_ID,
      preferredStyles: ["minimal", "indo_western", "smart_casual"],
      preferredColors: ["ivory", "black", "beige", "indigo", "pastel_blush"],
      preferredFits: ["relaxed", "regular"],
      dislikedStyles: ["neon", "heavy_embellishments"],
      comfortPreferences: ["breathable_fabrics", "easy_commute"],
      summary:
        "You gravitate toward calm neutrals, breathable fabrics, and versatile minimal or Indo-western silhouettes that move easily from college to internships.",
      onboardingCompleted: true,
      updatedAt: "2026-12-10T07:30:00.000Z",
    },
    signals: [
      {
        id: "sig-1",
        userId: MOCK_USER_ID,
        preferenceType: "style",
        preferenceValue: "minimal",
        sentiment: "like",
        source: "onboarding",
        createdAt: "2026-12-10T07:20:00.000Z",
      },
      {
        id: "sig-2",
        userId: MOCK_USER_ID,
        preferenceType: "inspiration",
        preferenceValue: "Indo-Western Kurti & Denim",
        sentiment: "like",
        source: "discover",
        createdAt: "2026-12-11T10:00:00.000Z",
      },
      {
        id: "sig-3",
        userId: MOCK_USER_ID,
        preferenceType: "constraint",
        preferenceValue: "breathable_fabrics",
        sentiment: "like",
        source: "onboarding",
        createdAt: "2026-12-10T07:25:00.000Z",
      },
    ],
    wardrobe,
    outfits: [sampleOutfit1, sampleOutfit2],
    feedback: [
      {
        id: "fb-1",
        userId: MOCK_USER_ID,
        outfitId: "outfit-sample-1",
        feedbackType: "like",
        comment: "Comfortable for full-day lectures.",
        createdAt: "2026-12-10T18:00:00.000Z",
      },
    ],
    history: [
      {
        id: "hist-1",
        userId: MOCK_USER_ID,
        outfitId: "outfit-sample-1",
        outfitName: "Minimal College Look",
        occasion: "college",
        items: sampleOutfit1.items.map((i) => i.item),
        wornAt: "2026-12-12T08:30:00.000Z",
        notes: "Confirmed worn for seminar presentation.",
      },
      {
        id: "hist-2",
        userId: MOCK_USER_ID,
        outfitId: "outfit-sample-2",
        outfitName: "Indo-Western Everyday Kurti",
        occasion: "college",
        items: sampleOutfit2.items.map((i) => i.item),
        wornAt: "2026-12-14T09:00:00.000Z",
        notes: "Easy commute look.",
      },
    ],
    calendar: [
      {
        id: "cal-1",
        userId: MOCK_USER_ID,
        outfitId: "outfit-sample-1",
        outfitName: "Minimal College Look",
        items: sampleOutfit1.items.map((i) => i.item),
        scheduledDate: "2026-12-16",
        eventName: "Project Review Presentation",
        status: "planned",
      },
      {
        id: "cal-2",
        userId: MOCK_USER_ID,
        outfitId: "outfit-sample-2",
        outfitName: "Indo-Western Everyday Kurti",
        items: sampleOutfit2.items.map((i) => i.item),
        scheduledDate: "2026-12-18",
        eventName: "College Cultural Club Meetup",
        status: "planned",
      },
    ],
    shoppingItems: [
      {
        id: "shop-1",
        userId: MOCK_USER_ID,
        name: "Structured Tan Tote Bag",
        imagePath: "/images/wardrobe/product-tote.svg",
        imageUrl: "/images/wardrobe/product-tote.svg",
        price: 1850,
        currency: "INR",
        status: "wishlist",
        createdAt: "2026-12-13T11:00:00.000Z",
        report: {
          productName: "Structured Tan Tote Bag",
          detectedAttributes: {
            category: "accessories",
            color: "tan",
            pattern: "solid",
            style: "minimal",
          },
          possibleDuplicates: [],
          estimatedCombinationsUnlocked: 5,
          combinationExamples: [
            "Ivory Linen Shirt + Warm Beige Chinos + Structured Tan Tote",
            "Black Cotton Kurti + Indigo Straight Jeans + Structured Tan Tote",
          ],
          budgetAssessment: {
            userBudget: 5000,
            itemPrice: 1850,
            currency: "INR",
            withinBudget: true,
            summary:
              "At INR 1,850, this fits within your stated INR 5,000 clothing budget (37% of budget).",
          },
          reasoning:
            "You currently have no accessories recorded in your wardrobe. A neutral structured tan tote pairs naturally with your ivory, beige, black, and indigo staples without duplicating existing items.",
          disclaimer:
            "Compatibility estimates are based on recorded wardrobe attributes and are guidance rather than a guaranteed purchase outcome.",
        },
      },
    ],
    chatSessions: [
      {
        id: "chat-1",
        userId: MOCK_USER_ID,
        title: "Styling my Black Cotton Kurti",
        createdAt: "2026-12-14T15:00:00.000Z",
      },
    ],
    chatMessages: {
      "chat-1": [
        {
          id: "msg-1",
          sessionId: "chat-1",
          role: "user",
          content: "How can I style my black cotton kurti for a college presentation?",
          createdAt: "2026-12-14T15:00:10.000Z",
        },
        {
          id: "msg-2",
          sessionId: "chat-1",
          role: "assistant",
          content:
            "From your wardrobe, pair your **Black Cotton Kurti** with your **Warm Beige Chinos** and **Minimal White Sneakers** for a neat, smart Indo-western presentation look. As a general styling note (not from your wardrobe), minimal silver stud earrings or a classic watch would complete it without feeling overdressed.",
          referencedItems: [
            byId("wardrobe-item-2"),
            byId("wardrobe-item-4"),
            byId("wardrobe-item-5"),
          ],
          suggestionKind: "mixed",
          createdAt: "2026-12-14T15:00:14.000Z",
        },
      ],
    },
    userBudget: 5000,
  };
}

let storeInstance: MockStoreState | null = null;

export function getMockStore(): MockStoreState {
  if (!storeInstance) {
    storeInstance = createInitialStore();
  }
  return storeInstance;
}

export function resetMockStore(): void {
  storeInstance = createInitialStore();
}
