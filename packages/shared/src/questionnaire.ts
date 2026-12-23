import type { StyleDnaQuestionnaireResponses } from "./types";

export type QuestionnaireFieldKey = keyof StyleDnaQuestionnaireResponses;

export interface QuestionnaireOptionDef<TId extends string = string> {
  id: TId;
  title: string;
  description: string;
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
      },
      {
        id: "OLD_MONEY",
        title: "Old Money",
        description:
          "Timeless elegance, sophisticated outfits, tailored pieces and refined styling.",
      },
      {
        id: "STREETWEAR",
        title: "Streetwear",
        description:
          "Oversized silhouettes, graphic pieces, sneakers and bold urban styling.",
      },
      {
        id: "BOHEMIAN_VINTAGE",
        title: "Bohemian & Vintage",
        description:
          "Relaxed silhouettes, artistic patterns, vintage influences and expressive details.",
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
      },
      {
        id: "PASTEL",
        title: "Pastel",
        description:
          "Soft pink, lavender, mint green, baby blue and other muted shades.",
      },
      {
        id: "EARTHY",
        title: "Earthy",
        description:
          "Olive, rust, terracotta, chocolate brown and warm natural tones.",
      },
      {
        id: "VIBRANT",
        title: "Vibrant",
        description:
          "Bright red, cobalt blue, orange, yellow and other statement colours.",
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
      },
      {
        id: "RELAXED",
        title: "Relaxed",
        description:
          "Comfortable clothing with a natural fit that is neither too loose nor too tight.",
      },
      {
        id: "FITTED",
        title: "Fitted",
        description:
          "Clothes that follow the body's natural shape and create a defined silhouette.",
      },
      {
        id: "STRUCTURED",
        title: "Structured",
        description:
          "Tailored clothing with defined shapes, clean lines and a polished appearance.",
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
      },
      {
        id: "PROFESSIONAL",
        title: "Professional & Office",
        description:
          "Office wear, meetings, workplace activities and professional events.",
      },
      {
        id: "CASUAL_LIFESTYLE",
        title: "Casual Everyday",
        description:
          "Daily errands, shopping, casual outings and meeting friends.",
      },
      {
        id: "SOCIAL_OCCASIONS",
        title: "Social Occasions",
        description:
          "Parties, dates, celebrations, events and special gatherings.",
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
      },
      {
        id: "ELEGANCE",
        title: "Elegance",
        description:
          "I want my outfits to look polished, sophisticated and well put together.",
      },
      {
        id: "TRENDINESS",
        title: "Trendiness",
        description:
          "I enjoy wearing fashionable pieces and keeping up with current trends.",
      },
      {
        id: "INDIVIDUALITY",
        title: "Individuality",
        description:
          "I want my outfits to express my personality and stand out from others.",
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
      },
      {
        id: "OCCASIONAL",
        title: "Occasional",
        description:
          "I occasionally try new trends while mostly sticking to my usual style.",
      },
      {
        id: "EXPERIMENTAL",
        title: "Experimental",
        description:
          "I enjoy exploring different aesthetics, colours and outfit combinations.",
      },
      {
        id: "BOLD",
        title: "Bold",
        description:
          "I love unconventional styling, statement pieces and attention-grabbing outfits.",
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
      },
      {
        id: "SHIRTS_AND_TROUSERS",
        title: "Shirts & Trousers",
        description:
          "Shirts, tailored trousers and polished everyday combinations.",
      },
      {
        id: "DRESSES_AND_SKIRTS",
        title: "Dresses & Skirts",
        description:
          "Dresses, skirts and feminine or elegant outfit combinations.",
      },
      {
        id: "COORDS_AND_LAYERS",
        title: "Co-ords & Layers",
        description:
          "Matching co-ord sets, jackets, layers and coordinated outfits.",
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
      },
      {
        id: "SOCIAL_MEDIA",
        title: "Social Media Creators",
        description:
          "Instagram creators, fashion influencers and online trends.",
      },
      {
        id: "CELEBRITIES_MEDIA",
        title: "Celebrities & Media",
        description:
          "Celebrity outfits, movies, television shows and popular personalities.",
      },
      {
        id: "PERSONAL_CREATIVITY",
        title: "Personal Creativity",
        description:
          "My own ideas, experimenting with clothes and creating unique combinations.",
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
      },
      {
        id: "BALANCED",
        title: "Balanced",
        description:
          "I combine timeless basics with a few fashionable and trending pieces.",
      },
      {
        id: "TREND_FOCUSED",
        title: "Trend-Focused",
        description:
          "I enjoy following the latest trends and updating my wardrobe frequently.",
      },
      {
        id: "UNIQUE",
        title: "Unique",
        description:
          "I prefer developing my own style rather than following established trends.",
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
      },
      {
        id: "WARDROBE_STYLING",
        title: "Style What I Own",
        description:
          "Help me create attractive outfit combinations using clothes I already own.",
      },
      {
        id: "DAILY_RECOMMENDATIONS",
        title: "Daily Outfits",
        description:
          "Suggest personalised outfits for my everyday activities and lifestyle.",
      },
      {
        id: "OCCASION_STYLING",
        title: "Occasion Styling",
        description:
          "Help me find suitable outfits for specific occasions, events and social gatherings.",
      },
    ],
  },
];
