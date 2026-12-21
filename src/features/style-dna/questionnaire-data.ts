import type {
  StyleDnaAiAnalysis,
  StyleDnaQuestionnairePayload,
  StyleDnaQuestionnaireResponses,
} from "@/types/domain";

export type QuestionnaireFieldKey = keyof StyleDnaQuestionnaireResponses;

export interface QuestionnaireOptionDef<TId extends string = string> {
  id: TId;
  title: string;
  description: string;
  imageUrl: string;
}

export interface QuestionnaireQuestionDef<
  K extends QuestionnaireFieldKey = QuestionnaireFieldKey,
> {
  number: number;
  key: K;
  category: string;
  question: string;
  options: [
    QuestionnaireOptionDef<StyleDnaQuestionnaireResponses[K]>,
    QuestionnaireOptionDef<StyleDnaQuestionnaireResponses[K]>,
    QuestionnaireOptionDef<StyleDnaQuestionnaireResponses[K]>,
    QuestionnaireOptionDef<StyleDnaQuestionnaireResponses[K]>,
  ];
}

export const STYLE_DNA_QUESTIONS: QuestionnaireQuestionDef[] = [
  {
    number: 1,
    key: "fashionAesthetic",
    category: "Personal Fashion Aesthetic",
    question:
      "Which fashion aesthetic best represents the style you naturally gravitate towards?",
    options: [
      {
        id: "MINIMALIST",
        title: "Minimalist",
        description:
          "Clean silhouettes, simple outfits, neutral colours and understated details.",
        imageUrl: "/images/discover/minimalist.svg",
      },
      {
        id: "OLD_MONEY",
        title: "Old Money",
        description:
          "Timeless elegance, sophisticated outfits, tailored pieces and refined styling.",
        imageUrl: "/images/discover/old-money.svg",
      },
      {
        id: "STREETWEAR",
        title: "Streetwear",
        description:
          "Oversized silhouettes, graphic pieces, sneakers and bold urban styling.",
        imageUrl: "/images/discover/streetwear.svg",
      },
      {
        id: "BOHEMIAN_VINTAGE",
        title: "Bohemian & Vintage",
        description:
          "Relaxed silhouettes, artistic patterns, vintage influences and expressive details.",
        imageUrl: "/images/discover/bohemian.svg",
      },
    ],
  },
  {
    number: 2,
    key: "colourPreference",
    category: "Colour Preferences",
    question:
      "Which colour palette do you feel most comfortable and confident wearing?",
    options: [
      {
        id: "NEUTRAL",
        title: "Neutral",
        description: "Black, white, beige, grey and cream.",
        imageUrl: "/images/discover/palette-neutral.svg",
      },
      {
        id: "PASTEL",
        title: "Pastel",
        description:
          "Soft pink, lavender, mint green, baby blue and other muted shades.",
        imageUrl: "/images/discover/palette-pastel.svg",
      },
      {
        id: "EARTHY",
        title: "Earthy",
        description:
          "Olive, rust, terracotta, chocolate brown and warm natural tones.",
        imageUrl: "/images/discover/palette-earthy.svg",
      },
      {
        id: "VIBRANT",
        title: "Vibrant",
        description:
          "Bright red, cobalt blue, orange, yellow and other statement colours.",
        imageUrl: "/images/discover/palette-vibrant.svg",
      },
    ],
  },
  {
    number: 3,
    key: "clothingFit",
    category: "Clothing Fit Preference",
    question:
      "What type of clothing fit do you prefer when putting together an outfit?",
    options: [
      {
        id: "OVERSIZED",
        title: "Oversized",
        description: "Loose, baggy and relaxed clothing with extra room.",
        imageUrl: "/images/discover/fit-oversized.svg",
      },
      {
        id: "RELAXED",
        title: "Relaxed",
        description:
          "Comfortable clothing with a natural fit that is neither too loose nor too tight.",
        imageUrl: "/images/discover/fit-relaxed.svg",
      },
      {
        id: "FITTED",
        title: "Fitted",
        description:
          "Clothes that follow the body's natural shape and create a defined silhouette.",
        imageUrl: "/images/discover/fit-fitted.svg",
      },
      {
        id: "STRUCTURED",
        title: "Structured",
        description:
          "Tailored clothing with defined shapes, clean lines and a polished appearance.",
        imageUrl: "/images/discover/fit-structured.svg",
      },
    ],
  },
  {
    number: 4,
    key: "lifestyle",
    category: "Lifestyle & Dressing Occasions",
    question:
      "Which part of your daily lifestyle requires the most outfit inspiration?",
    options: [
      {
        id: "COLLEGE_STUDENT",
        title: "College & Campus",
        description:
          "College classes, campus activities and everyday student life.",
        imageUrl: "/images/discover/casual.svg",
      },
      {
        id: "PROFESSIONAL",
        title: "Professional & Office",
        description:
          "Office wear, meetings, workplace activities and professional events.",
        imageUrl: "/images/discover/confidence.svg",
      },
      {
        id: "CASUAL_LIFESTYLE",
        title: "Casual Everyday",
        description:
          "Daily errands, shopping, casual outings and meeting friends.",
        imageUrl: "/images/discover/relaxed-personality.svg",
      },
      {
        id: "SOCIAL_OCCASIONS",
        title: "Social Occasions",
        description:
          "Parties, dates, celebrations, events and special gatherings.",
        imageUrl: "/images/discover/chic.svg",
      },
    ],
  },
  {
    number: 5,
    key: "stylingPriority",
    category: "Styling Priorities",
    question:
      "What is the most important factor you consider when choosing what to wear?",
    options: [
      {
        id: "COMFORT",
        title: "Comfort",
        description:
          "I prioritise comfort, ease of movement and practical clothing.",
        imageUrl: "/images/discover/comfortable.svg",
      },
      {
        id: "ELEGANCE",
        title: "Elegance",
        description:
          "I want my outfits to look polished, sophisticated and well put together.",
        imageUrl: "/images/discover/elegant.svg",
      },
      {
        id: "TRENDINESS",
        title: "Trendiness",
        description:
          "I enjoy wearing fashionable pieces and keeping up with current trends.",
        imageUrl: "/images/discover/trendy.svg",
      },
      {
        id: "INDIVIDUALITY",
        title: "Individuality",
        description:
          "I want my outfits to express my personality and stand out from others.",
        imageUrl: "/images/discover/creativity.svg",
      },
    ],
  },
  {
    number: 6,
    key: "experimentationLevel",
    category: "Fashion Experimentation",
    question:
      "How adventurous are you when experimenting with new clothing styles and outfit combinations?",
    options: [
      {
        id: "CLASSIC",
        title: "Classic",
        description:
          "I prefer familiar styles and rarely experiment with my outfits.",
        imageUrl: "/images/discover/play-it-safe.svg",
      },
      {
        id: "OCCASIONAL",
        title: "Occasional",
        description:
          "I occasionally try new trends while mostly sticking to my usual style.",
        imageUrl: "/images/discover/occasionally-experiment.svg",
      },
      {
        id: "EXPERIMENTAL",
        title: "Experimental",
        description:
          "I enjoy exploring different aesthetics, colours and outfit combinations.",
        imageUrl: "/images/discover/love-experimenting.svg",
      },
      {
        id: "BOLD",
        title: "Bold",
        description:
          "I love unconventional styling, statement pieces and attention-grabbing outfits.",
        imageUrl: "/images/discover/bold.svg",
      },
    ],
  },
  {
    number: 7,
    key: "outfitPreference",
    category: "Preferred Outfit Combinations",
    question:
      "Which type of outfit combination do you naturally enjoy wearing the most?",
    options: [
      {
        id: "TOPS_AND_JEANS",
        title: "Tops & Jeans",
        description:
          "Basic tops, T-shirts, denim and everyday casual combinations.",
        imageUrl: "/images/discover/outfit-tops-jeans.svg",
      },
      {
        id: "SHIRTS_AND_TROUSERS",
        title: "Shirts & Trousers",
        description:
          "Shirts, tailored trousers and polished everyday combinations.",
        imageUrl: "/images/discover/outfit-shirts-trousers.svg",
      },
      {
        id: "DRESSES_AND_SKIRTS",
        title: "Dresses & Skirts",
        description:
          "Dresses, skirts and feminine or elegant outfit combinations.",
        imageUrl: "/images/discover/outfit-dresses-skirts.svg",
      },
      {
        id: "COORDS_AND_LAYERS",
        title: "Co-ords & Layers",
        description:
          "Matching co-ord sets, jackets, layers and coordinated outfits.",
        imageUrl: "/images/discover/outfit-coords-layers.svg",
      },
    ],
  },
  {
    number: 8,
    key: "inspirationSource",
    category: "Fashion Inspiration Sources",
    question:
      "Where do you usually discover fashion inspiration and ideas for your outfits?",
    options: [
      {
        id: "PINTEREST",
        title: "Pinterest & Moodboards",
        description:
          "Aesthetic moodboards, outfit collections and curated fashion inspiration.",
        imageUrl: "/images/discover/inspo-pinterest.svg",
      },
      {
        id: "SOCIAL_MEDIA",
        title: "Social Media Creators",
        description:
          "Instagram creators, fashion influencers and online trends.",
        imageUrl: "/images/discover/inspo-social.svg",
      },
      {
        id: "CELEBRITIES_MEDIA",
        title: "Celebrities & Media",
        description:
          "Celebrity outfits, movies, television shows and popular personalities.",
        imageUrl: "/images/discover/inspo-media.svg",
      },
      {
        id: "PERSONAL_CREATIVITY",
        title: "Personal Creativity",
        description:
          "My own ideas, experimenting with clothes and creating unique combinations.",
        imageUrl: "/images/discover/experimental.svg",
      },
    ],
  },
  {
    number: 9,
    key: "trendApproach",
    category: "Approach to Fashion Trends",
    question:
      "How do you prefer to balance timeless fashion with current trends?",
    options: [
      {
        id: "TIMELESS",
        title: "Timeless",
        description:
          "I prefer classic wardrobe essentials that remain stylish over time.",
        imageUrl: "/images/discover/timeless.svg",
      },
      {
        id: "BALANCED",
        title: "Balanced",
        description:
          "I combine timeless basics with a few fashionable and trending pieces.",
        imageUrl: "/images/discover/mix-of-both.svg",
      },
      {
        id: "TREND_FOCUSED",
        title: "Trend-Focused",
        description:
          "I enjoy following the latest trends and updating my wardrobe frequently.",
        imageUrl: "/images/discover/trend-driven.svg",
      },
      {
        id: "UNIQUE",
        title: "Unique",
        description:
          "I prefer developing my own style rather than following established trends.",
        imageUrl: "/images/discover/vintage.svg",
      },
    ],
  },
  {
    number: 10,
    key: "primaryGoal",
    category: "Primary Styling Goal",
    question: "What is the main thing you want Stylo to help you achieve?",
    options: [
      {
        id: "DISCOVER_STYLE",
        title: "Discover My Style",
        description:
          "Help me discover my personal fashion identity and understand what styles suit my preferences.",
        imageUrl: "/images/discover/elegance.svg",
      },
      {
        id: "WARDROBE_STYLING",
        title: "Style What I Own",
        description:
          "Help me create attractive outfit combinations using clothes I already own.",
        imageUrl: "/images/discover/simple.svg",
      },
      {
        id: "DAILY_RECOMMENDATIONS",
        title: "Daily Outfits",
        description:
          "Suggest personalised outfits for my everyday activities and lifestyle.",
        imageUrl: "/images/discover/mostly-timeless.svg",
      },
      {
        id: "OCCASION_STYLING",
        title: "Occasion Styling",
        description:
          "Help me find suitable outfits for specific occasions, events and social gatherings.",
        imageUrl: "/images/discover/sophistication.svg",
      },
    ],
  },
];

export function deriveStyleProfileFieldsFromQuestionnaire(
  responses: StyleDnaQuestionnaireResponses
): {
  preferredStyles: string[];
  preferredColors: string[];
  preferredFits: string[];
  comfortPreferences: string[];
} {
  const styleMap: Record<
    StyleDnaQuestionnaireResponses["fashionAesthetic"],
    string[]
  > = {
    MINIMALIST: ["minimal", "monochrome"],
    OLD_MONEY: ["classic", "smart_casual"],
    STREETWEAR: ["streetwear", "athleisure"],
    BOHEMIAN_VINTAGE: ["boho", "classic"],
  };

  const colourMap: Record<
    StyleDnaQuestionnaireResponses["colourPreference"],
    string[]
  > = {
    NEUTRAL: ["black", "white", "beige", "ivory", "grey"],
    PASTEL: ["pastel_blush", "lavender", "sage", "ivory"],
    EARTHY: ["olive", "terracotta", "beige", "maroon"],
    VIBRANT: ["mustard", "indigo", "terracotta", "maroon"],
  };

  const fitMap: Record<
    StyleDnaQuestionnaireResponses["clothingFit"],
    string[]
  > = {
    OVERSIZED: ["oversized", "relaxed"],
    RELAXED: ["relaxed", "regular"],
    FITTED: ["tailored", "regular"],
    STRUCTURED: ["structured", "tailored"],
  };

  const styles = new Set<string>(styleMap[responses.fashionAesthetic]);
  if (responses.stylingPriority === "ELEGANCE") styles.add("classic");
  if (responses.stylingPriority === "COMFORT") styles.add("smart_casual");
  if (responses.colourPreference === "PASTEL") styles.add("pastel_soft");
  if (responses.outfitPreference === "COORDS_AND_LAYERS")
    styles.add("smart_casual");

  const comfort = new Set<string>();
  if (responses.stylingPriority === "COMFORT") {
    comfort.add("breathable_fabrics");
    comfort.add("all_day_footwear");
  }
  if (
    responses.lifestyle === "COLLEGE_STUDENT" ||
    responses.lifestyle === "CASUAL_LIFESTYLE"
  ) {
    comfort.add("easy_commute");
  }
  if (responses.outfitPreference === "COORDS_AND_LAYERS") {
    comfort.add("lightweight_layers");
  }
  if (comfort.size === 0) {
    comfort.add("breathable_fabrics");
  }

  return {
    preferredStyles: Array.from(styles),
    preferredColors: colourMap[responses.colourPreference],
    preferredFits: fitMap[responses.clothingFit],
    comfortPreferences: Array.from(comfort),
  };
}

/**
 * Deterministic, strictly grounded Style DNA analyzer used when Gemini is
 * unconfigured or unavailable. Never invents owned items or body attributes.
 */
export function buildDeterministicStyleDnaAnalysis(
  payload: StyleDnaQuestionnairePayload
): StyleDnaAiAnalysis {
  const r = payload.responses;

  const aestheticCopy: Record<
    StyleDnaQuestionnaireResponses["fashionAesthetic"],
    { title: string; description: string }
  > = {
    MINIMALIST: {
      title: "Refined Minimalist",
      description:
        "You naturally gravitate towards clean silhouettes, intentional simplicity and understated details that let fit and fabric speak first.",
    },
    OLD_MONEY: {
      title: "Quiet Old Money",
      description:
        "You favour timeless elegance, tailored structure and polished proportions that feel composed and enduring across settings.",
    },
    STREETWEAR: {
      title: "Modern Urban Streetwear",
      description:
        "You lean towards expressive urban silhouettes, relaxed proportions, sneakers and confident street-ready styling.",
    },
    BOHEMIAN_VINTAGE: {
      title: "Bohemian & Vintage Expressive",
      description:
        "You are drawn to relaxed movement, vintage character, artistic textures and thoughtful details that feel personal.",
    },
  };

  const paletteCopy: Record<
    StyleDnaQuestionnaireResponses["colourPreference"],
    { paletteName: string; shades: string[]; guidance: string }
  > = {
    NEUTRAL: {
      paletteName: "Crisp Editorial Neutrals",
      shades: ["Black", "White", "Beige", "Grey", "Cream"],
      guidance:
        "Anchor outfits in monochrome or tonal neutral pairings, adding contrast through crisp light-over-dark layering and varied textures.",
    },
    PASTEL: {
      paletteName: "Soft Muted Pastels",
      shades: ["Soft Pink", "Lavender", "Mint Green", "Baby Blue", "Ivory"],
      guidance:
        "Pair one soft pastel focus piece with airy ivory or pale neutral anchors to keep the palette calm and cohesive.",
    },
    EARTHY: {
      paletteName: "Warm Natural Earth Tones",
      shades: ["Olive", "Rust", "Terracotta", "Chocolate Brown", "Sand"],
      guidance:
        "Combine deep espresso or olive anchors with warmer terracotta and cream accents for grounded, rich everyday combinations.",
    },
    VIBRANT: {
      paletteName: "Confident Statement Colour",
      shades: ["Bright Red", "Cobalt Blue", "Orange", "Yellow", "Crisp White"],
      guidance:
        "Let one bold statement hue lead each outfit while keeping supporting pieces clean so the colour feels intentional.",
    },
  };

  const silhouetteCopy: Record<
    StyleDnaQuestionnaireResponses["clothingFit"],
    { fitFocus: string; shapes: string[]; guidance: string }
  > = {
    OVERSIZED: {
      fitFocus: "Relaxed Oversized Proportions",
      shapes: ["Roomy outer layers", "Drop-shoulder tops", "Wide-leg bottoms"],
      guidance:
        "Balance generous volume with clean sleeve cuffs, neat necklines or structured footwear so oversized pieces stay intentional.",
    },
    RELAXED: {
      fitFocus: "Natural Everyday Ease",
      shapes: ["Easy-drape tops", "Straight-cut bottoms", "Unstructured layers"],
      guidance:
        "Stick to breathable, natural-drape cuts that move easily through your day without clinging or feeling bulky.",
    },
    FITTED: {
      fitFocus: "Defined Clean Silhouette",
      shapes: ["Close-cut tops", "Streamlined waistlines", "Neat tapered lines"],
      guidance:
        "Highlight defined lines cleanly by pairing fitted anchors with one subtly fluid or structured layer when desired.",
    },
    STRUCTURED: {
      fitFocus: "Tailored Architectural Lines",
      shapes: ["Sharp shoulders", "Crisp collars", "Tailored trousers & co-ords"],
      guidance:
        "Prioritise clean seams, pressed creases and crisp layering pieces that hold their shape from morning to evening.",
    },
  };

  const lifestyleLabels: Record<StyleDnaQuestionnaireResponses["lifestyle"], string> = {
    COLLEGE_STUDENT: "College & campus days",
    PROFESSIONAL: "Office & professional settings",
    CASUAL_LIFESTYLE: "Casual everyday outings",
    SOCIAL_OCCASIONS: "Parties, dates & social occasions",
  };

  const priorityLabels: Record<
    StyleDnaQuestionnaireResponses["stylingPriority"],
    string
  > = {
    COMFORT: "Comfort-first practicality",
    ELEGANCE: "Polished elegance",
    TRENDINESS: "Current trend awareness",
    INDIVIDUALITY: "Expressive individuality",
  };

  const experimentationLabels: Record<
    StyleDnaQuestionnaireResponses["experimentationLevel"],
    string
  > = {
    CLASSIC: "Classic & consistent",
    OCCASIONAL: "Thoughtfully curious",
    EXPERIMENTAL: "Actively exploratory",
    BOLD: "Bold & statement-driven",
  };

  const outfitLabels: Record<
    StyleDnaQuestionnaireResponses["outfitPreference"],
    string
  > = {
    TOPS_AND_JEANS: "tops paired with denim",
    SHIRTS_AND_TROUSERS: "shirts with tailored trousers",
    DRESSES_AND_SKIRTS: "dresses and skirt silhouettes",
    COORDS_AND_LAYERS: "coordinated sets and layered looks",
  };

  const trendLabels: Record<StyleDnaQuestionnaireResponses["trendApproach"], string> = {
    TIMELESS: "timeless wardrobe longevity",
    BALANCED: "a balanced mix of classics and current pieces",
    TREND_FOCUSED: "fresh, trend-forward updates",
    UNIQUE: "independent personal expression beyond trend cycles",
  };

  const goalLabels: Record<StyleDnaQuestionnaireResponses["primaryGoal"], string> = {
    DISCOVER_STYLE: "clarifying your personal fashion identity",
    WARDROBE_STYLING: "building sharper combinations from clothes you already own",
    DAILY_RECOMMENDATIONS: "streamlining daily outfit decisions",
    OCCASION_STYLING: "planning standout looks for specific occasions",
  };

  const secondaryInfluences = [
    priorityLabels[r.stylingPriority],
    `${experimentationLabels[r.experimentationLevel]} experimentation`,
    `Focus on ${trendLabels[r.trendApproach]}`,
  ];

  const primary = aestheticCopy[r.fashionAesthetic];
  const palette = paletteCopy[r.colourPreference];
  const silhouette = silhouetteCopy[r.clothingFit];

  const outfitRecommendations = [
    {
      title: `${primary.title} Formula for ${lifestyleLabels[r.lifestyle]}`,
      occasion: lifestyleLabels[r.lifestyle],
      description: `Build around ${outfitLabels[r.outfitPreference]} in ${palette.shades.slice(0, 2).join(" and ")} tones with a ${r.clothingFit.toLowerCase()} fit that honours ${priorityLabels[r.stylingPriority].toLowerCase()}.`,
    },
    {
      title: `Elevated ${palette.paletteName} Layering Concept`,
      occasion:
        r.lifestyle === "SOCIAL_OCCASIONS"
          ? "Evening & gatherings"
          : "Smart-casual transitions",
      description: `Combine a clean ${palette.shades[0] ?? "neutral"} base with ${palette.shades[2] ?? palette.shades[1] ?? "tonal"} accents and ${(silhouette.shapes[0] ?? "clean silhouettes").toLowerCase()} for a look aligned with ${trendLabels[r.trendApproach]}.`,
    },
    {
      title: `${experimentationLabels[r.experimentationLevel]} Styling Twist`,
      occasion: "Personal expression",
      description: `Keep your preferred ${outfitLabels[r.outfitPreference]} silhouette as the anchor and introduce one subtle focal detail inspired by ${r.inspirationSource.toLowerCase().replaceAll("_", " ")}.`,
    },
  ];

  return {
    primaryAesthetic: primary,
    secondaryInfluences,
    preferredColourPalette: palette,
    preferredSilhouettes: silhouette,
    fashionPersonality: {
      archetype: `${experimentationLabels[r.experimentationLevel]} · ${primary.title}`,
      summary: `Your choices point to a style personality anchored in ${priorityLabels[r.stylingPriority].toLowerCase()}, shaped by ${trendLabels[r.trendApproach]} and focused on ${goalLabels[r.primaryGoal]}.`,
    },
    stylingStrengths: [
      `Clear direction towards ${primary.title.toLowerCase()} silhouettes with ${r.clothingFit.toLowerCase()} proportions.`,
      `Consistent colour instinct centred on ${palette.paletteName.toLowerCase()}.`,
      `Practical alignment with ${lifestyleLabels[r.lifestyle].toLowerCase()} through ${outfitLabels[r.outfitPreference]}.`,
      `Intentional styling goal: ${goalLabels[r.primaryGoal]}.`,
    ],
    outfitRecommendations,
    overallSummary: `Your Style DNA combines a ${primary.title} foundation with ${palette.paletteName.toLowerCase()} and ${r.clothingFit.toLowerCase()} fits, tailored around ${lifestyleLabels[r.lifestyle].toLowerCase()} and ${priorityLabels[r.stylingPriority].toLowerCase()}.`,
    generatedAt: new Date().toISOString(),
    source: "fallback",
  };
}
