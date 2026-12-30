"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Bookmark,
  CloudSun,
  Loader2,
  LocateFixed,
  MapPin,
  MapPinOff,
  Plus,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import {
  EmptyState,
  ErrorState,
  LoadingCardGrid,
} from "@/components/shared/states";
import { OutfitCard } from "@/components/stylist/outfit-card";
import { WardrobeItemCard } from "@/components/wardrobe/wardrobe-item-card";
import { getAnalyticsService } from "@/features/analytics/services/analyticsService";
import { getContextualService } from "@/features/outfit-rescue/services/contextualService";
import { getStylistService } from "@/features/recommendations/services/stylistService";
import { getWardrobeService } from "@/features/wardrobe/services/wardrobeService";
import { useServiceQuery } from "@/hooks/use-service-query";
import {
  recommendOutfitsSchema,
  type RecommendOutfitsInput,
} from "@/lib/validations/stylist";
import {
  OCCASION_LABELS,
  OCCASIONS,
  STYLE_TAG_LABELS,
  STYLE_TAGS,
  type Outfit,
  type WeatherSnapshot,
} from "@/types/domain";

type LocationStatus =
  | "detecting"
  | "granted"
  | "denied"
  | "unavailable"
  | "manual";

function getWeatherVisual(weather: WeatherSnapshot | null): {
  src: string;
  alt: string;
  label: string;
} {
  const condition = (weather?.condition ?? "").toLowerCase();
  if (!weather?.available) {
    return {
      src: "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?auto=format&fit=crop&w=1200&q=80",
      alt: "Soft cloudy sky",
      label: "Weather",
    };
  }
  if (/(thunder|storm|lightning)/.test(condition)) {
    return {
      src: "https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?auto=format&fit=crop&w=1200&q=80",
      alt: "Thunderstorm sky",
      label: "Stormy",
    };
  }
  if (/(rain|drizzle|shower)/.test(condition)) {
    return {
      src: "https://images.unsplash.com/photo-1519692933481-e162a57d6721?auto=format&fit=crop&w=1200&q=80",
      alt: "Rainy weather",
      label: "Rainy",
    };
  }
  if (/(snow|sleet|ice|blizzard)/.test(condition)) {
    return {
      src: "https://images.unsplash.com/photo-1477601263568-180e2c6d046e?auto=format&fit=crop&w=1200&q=80",
      alt: "Snowy landscape",
      label: "Snowy",
    };
  }
  if (/(fog|mist|haze|smoke)/.test(condition)) {
    return {
      src: "https://images.unsplash.com/photo-1485236715568-ddc5ee6ca227?auto=format&fit=crop&w=1200&q=80",
      alt: "Misty weather",
      label: "Misty",
    };
  }
  if (/(cloud|overcast)/.test(condition)) {
    return {
      src: "https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=1200&q=80",
      alt: "Cloudy sky",
      label: "Cloudy",
    };
  }
  if (/(clear|sunny)/.test(condition)) {
    return {
      src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80",
      alt: "Clear sunny sky",
      label: "Sunny",
    };
  }
  if (/(wind)/.test(condition)) {
    return {
      src: "https://images.unsplash.com/photo-1527482797697-8795b05a13fe?auto=format&fit=crop&w=1200&q=80",
      alt: "Windy sky",
      label: "Windy",
    };
  }
  return {
    src: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
    alt: "Outdoor weather scene",
    label: weather?.condition ?? "Weather",
  };
}

export function DashboardOverview({
  displayName,
  profileCity = null,
}: {
  displayName: string;
  profileCity?: string | null;
}) {
  const [cityInput, setCityInput] = useState(profileCity ?? "");
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [locationStatus, setLocationStatus] =
    useState<LocationStatus>("detecting");
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [manualError, setManualError] = useState<string | null>(null);
  const cityInputRef = useRef<HTMLInputElement>(null);

  const stylistService = getStylistService();
  const [generatedOutfits, setGeneratedOutfits] = useState<Outfit[]>([]);
  const [stylistNotice, setStylistNotice] = useState<string | null>(null);
  const [stylistError, setStylistError] = useState<string | null>(null);
  const [busyOutfitId, setBusyOutfitId] = useState<string | null>(null);
  const [refineNote, setRefineNote] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { isSubmitting: isGeneratingOutfits },
  } = useForm({
    resolver: zodResolver(recommendOutfitsSchema),
    defaultValues: {
      occasion: "college" as const,
      style: "minimal",
      weatherOverride: "",
      comfort: "breathable fabrics",
      commute: "",
      extraRequirements: "",
      location: profileCity ?? "",
      count: 3,
    },
  });

  const { data, loading, error, refetch } = useServiceQuery(async () => {
    const [wardrobe, savedOutfits, insights] = await Promise.all([
      getWardrobeService().listItems({ page: 1, pageSize: 4 }),
      getStylistService().listSavedOutfits(1, 3),
      getAnalyticsService().getWardrobeInsights(),
    ]);
    return { wardrobe, savedOutfits, insights };
  }, []);

  const detectLocationWeather = useCallback(() => {
    setManualError(null);
    setLocationMessage(null);

    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setLocationStatus("unavailable");
      setLocationMessage(
        "Automatic location detection is not supported in this browser. Enter your city manually below."
      );
      setWeatherLoading(false);
      return;
    }

    setLocationStatus("detecting");
    setWeatherLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        setLocationStatus("granted");
        try {
          const next = await getContextualService().getWeather({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
          setWeather(next);
          if (next.location) {
            setCityInput(next.location);
          }
        } catch {
          setWeather({
            available: false,
            location: null,
            temperatureC: null,
            condition: null,
            humidityPercent: null,
            advisory: null,
            source: null,
            observedAt: null,
            reasonUnavailable:
              "Could not fetch live weather for your detected location right now. You can enter a city manually below.",
          });
        } finally {
          setWeatherLoading(false);
        }
      },
      (geoError) => {
        setWeatherLoading(false);
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setLocationStatus("denied");
          setLocationMessage(
            "Location permission was not granted. Please enter your city manually below to view live weather."
          );
        } else {
          setLocationStatus("unavailable");
          setLocationMessage(
            "Could not detect your location automatically. Please enter your city manually below."
          );
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 5 * 60 * 1000,
      }
    );
  }, []);

  useEffect(() => {
    detectLocationWeather();
  }, [detectLocationWeather]);

  async function handleWeatherLookup(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = cityInput.trim();
    if (trimmed.length < 2) {
      setManualError("Please enter a city name (at least 2 characters).");
      cityInputRef.current?.focus();
      return;
    }

    setManualError(null);
    setWeatherLoading(true);
    try {
      const next = await getContextualService().getWeather({
        location: trimmed,
      });
      setWeather(next);
      setLocationStatus("manual");
      setLocationMessage(null);
    } catch {
      setManualError("Could not check weather right now. Please try again.");
    } finally {
      setWeatherLoading(false);
    }
  }

  async function handleGenerateOutfits(values: RecommendOutfitsInput) {
    setStylistError(null);
    setStylistNotice(null);
    try {
      const result = await stylistService.recommend({
        ...values,
        weatherOverride: values.weatherOverride?.trim() || null,
        comfort: values.comfort?.trim() || null,
        commute: values.commute?.trim() || null,
        extraRequirements: values.extraRequirements?.trim() || null,
        location: values.location?.trim() || null,
      });
      setGeneratedOutfits(result.outfits);
      if (result.notice) {
        setStylistNotice(result.notice);
      }
    } catch (err) {
      setStylistError(
        err instanceof Error
          ? err.message
          : "Could not generate outfit recommendations right now."
      );
    }
  }

  async function handleSaveOutfit(outfit: Outfit) {
    setBusyOutfitId(outfit.id);
    try {
      const updated = await stylistService.toggleSaveOutfit(
        outfit.id,
        !outfit.isSaved
      );
      setGeneratedOutfits((prev) =>
        prev.map((o) => (o.id === outfit.id ? updated : o))
      );
      setStylistNotice(
        updated.isSaved
          ? `Saved "${updated.name}" to your Saved Outfits.`
          : `Removed "${updated.name}" from Saved Outfits.`
      );
    } finally {
      setBusyOutfitId(null);
    }
  }

  async function handleOutfitFeedback(
    outfit: Outfit,
    type: "like" | "dislike"
  ) {
    setBusyOutfitId(outfit.id);
    try {
      await stylistService.submitFeedback({
        outfitId: outfit.id,
        feedbackType: type,
      });
      setGeneratedOutfits((prev) =>
        prev.map((o) => (o.id === outfit.id ? { ...o, feedback: type } : o))
      );
      setStylistNotice(`Recorded your ${type} feedback for "${outfit.name}".`);
    } finally {
      setBusyOutfitId(null);
    }
  }

  async function handleReplaceOutfitItem(outfit: Outfit, itemId: string) {
    setBusyOutfitId(outfit.id);
    try {
      const refined = await stylistService.refine({
        outfitId: outfit.id,
        instruction:
          refineNote.trim() ||
          "Swap this piece for another available wardrobe item",
        replaceItemId: itemId,
      });
      setGeneratedOutfits((prev) =>
        prev.map((o) => (o.id === outfit.id ? refined : o))
      );
      setStylistNotice(`Swapped item in "${refined.name}".`);
    } finally {
      setBusyOutfitId(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title={`Hello, ${displayName}`}
          description="Loading your wardrobe and styling overview…"
        />
        <LoadingCardGrid count={3} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <PageHeader
          title={`Hello, ${displayName}`}
          description="Your personal fashion workspace."
        />
        <ErrorState
          message={error ?? "Could not load your dashboard right now."}
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <FadeIn className="space-y-8">
      <PageHeader
        title={`Hello, ${displayName}`}
        titleClassName="font-didone text-heading"
        descriptionClassName="text-subheading"
        description="Your wardrobe, style context, and everyday outfit shortcuts in one calm space."
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/wardrobe/add">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add item
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/stylist">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Open AI Stylist
              </Link>
            </Button>
          </>
        }
      />

      {/* Top row: AI Stylist context generator + today's weather */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col space-y-3 lg:col-span-2">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="font-didone text-2xl uppercase tracking-[0.02em] text-heading">
                AI Stylist
              </h2>
              <p className="mt-1 text-sm text-subheading">
                Build outfit combinations strictly from available items in your wardrobe.
              </p>
            </div>
            <Link
              href="/outfits"
              className="inline-flex shrink-0 items-center gap-1.5 pb-0.5 text-xs font-medium text-content transition-colors hover:text-foreground"
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              Saved Outfits
            </Link>
          </div>

          <Card className="flex-1 border-border/80 shadow-[0_14px_34px_-22px_rgba(38,21,12,0.28)]">
            <CardHeader className="pb-4">
              <CardTitle className="font-editorial text-xl font-medium text-heading">
                Choose your context
              </CardTitle>
              <CardDescription className="text-subheading">
                Override weather or add commute and dress-code requirements. Items
                marked in laundry or archived are automatically excluded.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSubmit(handleGenerateOutfits)}
                className="space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="dashboard-stylist-occasion">Occasion</Label>
                    <Select
                      id="dashboard-stylist-occasion"
                      {...register("occasion")}
                    >
                      {OCCASIONS.map((occ) => (
                        <option key={occ} value={occ}>
                          {OCCASION_LABELS[occ]}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="dashboard-stylist-style">
                      Preferred style
                    </Label>
                    <Select
                      id="dashboard-stylist-style"
                      {...register("style")}
                    >
                      {STYLE_TAGS.map((tag) => (
                        <option key={tag} value={tag}>
                          {STYLE_TAG_LABELS[tag]}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="dashboard-stylist-weather">
                      Weather override (optional)
                    </Label>
                    <Input
                      id="dashboard-stylist-weather"
                      placeholder="e.g. Humid 31°C, light rain"
                      {...register("weatherOverride")}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="dashboard-stylist-comfort">
                      Comfort preference
                    </Label>
                    <Input
                      id="dashboard-stylist-comfort"
                      placeholder="e.g. breathable fabrics"
                      {...register("comfort")}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="dashboard-stylist-commute">
                      Commute (optional)
                    </Label>
                    <Input
                      id="dashboard-stylist-commute"
                      placeholder="e.g. Metro + 15 min walk"
                      {...register("commute")}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="dashboard-stylist-location">
                      City for live weather (optional)
                    </Label>
                    <Input
                      id="dashboard-stylist-location"
                      placeholder="e.g. Mumbai, Bengaluru"
                      {...register("location")}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="dashboard-stylist-extra">
                    Extra requirements (optional)
                  </Label>
                  <Textarea
                    id="dashboard-stylist-extra"
                    rows={2}
                    placeholder="e.g. Presenting in front of faculty, avoid heavy layers"
                    {...register("extraRequirements")}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <Button type="submit" disabled={isGeneratingOutfits}>
                    {isGeneratingOutfits ? (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                    )}
                    {isGeneratingOutfits
                      ? "Building combinations…"
                      : "Generate outfit recommendations"}
                  </Button>

                  {generatedOutfits.length > 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isGeneratingOutfits}
                      onClick={() =>
                        void handleGenerateOutfits(
                          recommendOutfitsSchema.parse(getValues())
                        )
                      }
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      Regenerate
                    </Button>
                  ) : null}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="flex">
          <div className="relative flex h-full min-h-[340px] w-full flex-col justify-between overflow-hidden rounded-none border border-border/80 shadow-[0_14px_34px_-22px_rgba(38,21,12,0.45)]">
            <Image
              src={getWeatherVisual(weather).src}
              alt={getWeatherVisual(weather).alt}
              fill
              sizes="(max-width: 1024px) 100vw, 420px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1a1110]/86 via-[#2a1a14]/45 to-[#2a1a14]/12" />
            <div className="absolute inset-0 bg-gradient-to-br from-[#f2a154]/10 via-transparent to-transparent" />

            <div className="relative z-10 flex h-full flex-col justify-between p-5 text-white sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
                    <CloudSun className="h-4 w-4 text-[#ffd8a8]" aria-hidden="true" />
                    Today&apos;s weather
                  </p>
                  <p className="mt-1 text-xs text-white/85">
                    Used as context for styling when available
                  </p>
                </div>
                <button
                  type="button"
                  onClick={detectLocationWeather}
                  disabled={weatherLoading}
                  title="Detect my current location"
                  aria-label="Detect my current location"
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/20 text-white/90 backdrop-blur-sm transition-colors hover:bg-black/35 disabled:opacity-50"
                >
                  <LocateFixed
                    className={weatherLoading ? "h-4 w-4 animate-pulse" : "h-4 w-4"}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div className="mt-8 space-y-4">
                {locationStatus === "detecting" || (weatherLoading && !weather) ? (
                  <div className="flex items-start gap-3 text-sm text-white/85">
                    <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[#ffd8a8]" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-white">Detecting your location…</p>
                      <p className="mt-1 text-xs leading-relaxed text-white/72">
                        Allow location access for automatic live weather, or enter your city below.
                      </p>
                    </div>
                  </div>
                ) : weather?.available ? (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
                      <span className="font-editorial text-5xl font-medium leading-none text-white">
                        {weather.temperatureC}°C
                      </span>
                      <span className="rounded-full bg-white/16 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                        {weather.condition}
                      </span>
                    </div>
                    <p className="flex items-center gap-1.5 text-sm text-white/90">
                      <MapPin className="h-4 w-4 text-[#ffd8a8]" aria-hidden="true" />
                      <span>{weather.location}</span>
                      <span className="text-white/65">
                        · {locationStatus === "granted" ? "Auto-detected" : "Manual"}
                      </span>
                    </p>
                    {weather.advisory ? (
                      <p className="max-w-sm text-sm leading-relaxed text-white/82">{weather.advisory}</p>
                    ) : null}
                    <p className="text-[11px] text-white/60">Source: {weather.source ?? "Weather API"}</p>
                  </div>
                ) : locationStatus === "denied" || locationStatus === "unavailable" ? (
                  <div role="status" className="space-y-1.5 text-sm">
                    <p className="flex items-center gap-2 font-medium text-white">
                      <MapPinOff className="h-4 w-4 text-[#ffd8a8]" aria-hidden="true" />
                      {locationStatus === "denied" ? "Location permission not granted" : "Enter your location manually"}
                    </p>
                    <p className="max-w-sm text-xs leading-relaxed text-white/75">
                      {locationMessage ?? "Enter your city manually below to view live weather. Stylo never fabricates weather conditions."}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5 text-sm">
                    <p className="font-medium text-white">Forecast unavailable</p>
                    <p className="max-w-sm text-xs leading-relaxed text-white/75">
                      {weather?.reasonUnavailable ?? "Location or forecast data is unavailable. Stylo never fabricates weather conditions."}
                    </p>
                  </div>
                )}

                <form onSubmit={handleWeatherLookup} className="space-y-2 pt-1">
                  <div className="flex gap-2">
                    <Input
                      ref={cityInputRef}
                      value={cityInput}
                      onChange={(e) => {
                        setCityInput(e.target.value);
                        if (manualError) setManualError(null);
                      }}
                      placeholder={profileCity ? `City (e.g. ${profileCity})` : "Enter city (e.g. Bengaluru)"}
                      aria-label="Manual city for weather lookup"
                      className="h-10 border-white/20 bg-black/25 text-xs text-white placeholder:text-white/55 backdrop-blur-sm focus-visible:ring-white/40"
                    />
                    <Button type="submit" size="sm" disabled={weatherLoading} className="h-10 bg-[#fff9f0] px-4 text-[#26150c] hover:bg-white">
                      {weatherLoading ? "Checking…" : "Check"}
                    </Button>
                  </div>
                  {manualError ? <p className="text-[11px] text-[#ffd3cf]">{manualError}</p> : null}
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Generated outfit recommendations (no Shop on Amazon section on Dashboard) */}
      {stylistError ? <ErrorState message={stylistError} /> : null}
      {stylistNotice ? <Alert variant="success">{stylistNotice}</Alert> : null}

      {generatedOutfits.length > 0 ? (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-didone text-2xl uppercase tracking-[0.02em] text-heading">
              Recommended outfits ({generatedOutfits.length})
            </h2>
            <Input
              value={refineNote}
              onChange={(e) => setRefineNote(e.target.value)}
              placeholder="Optional swap note before clicking Swap on an item…"
              aria-label="Optional swap note"
              className="sm:max-w-xs"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {generatedOutfits.map((outfit) => (
              <OutfitCard
                key={outfit.id}
                outfit={outfit}
                busy={busyOutfitId === outfit.id}
                onSave={(o) => void handleSaveOutfit(o)}
                onFeedback={(o, t) => void handleOutfitFeedback(o, t)}
                onReplaceItem={(o, id) => void handleReplaceOutfitItem(o, id)}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Quick access */}
      <section className="space-y-4">
        <div>
          <h2 className="font-didone text-2xl uppercase tracking-[0.02em] text-heading">Quick access</h2>
          <p className="mt-1 text-sm text-subheading">Pick where you want to start.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Link
            href="/stylist"
            className="group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-none border border-border/80 bg-[#e7e1d8] p-6 shadow-[0_10px_28px_-18px_rgba(74,37,17,0.32)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-18px_rgba(74,37,17,0.38)] sm:min-h-[260px] sm:p-7 md:bg-[#f6f5f1]"
          >
            <Image
              src="/images/ai-stylist-bg.jpg"
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 540px"
              aria-hidden="true"
              className="pointer-events-none object-cover object-right transition-transform duration-500 group-hover:scale-[1.03] md:brightness-110 md:saturate-[0.2]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#ece7df]/75 via-[#ece7df]/28 to-transparent md:bg-[radial-gradient(ellipse_66%_78%_at_50%_50%,rgba(247,246,242,0.9)_0%,rgba(247,246,242,0.42)_64%,transparent_100%)]"
            />
            <div className="relative z-10 flex items-start justify-start">
              <span className="inline-flex items-center rounded-full border border-[#26150c]/12 bg-white/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4a2511] backdrop-blur-xs">
                Style me
              </span>
            </div>
            <div className="relative z-10 mt-10 max-w-[16rem] sm:max-w-[17rem]">
              <p className="font-editorial text-3xl font-medium leading-tight text-subheading">AI Stylist</p>
              <p className="mt-2 text-sm leading-relaxed text-[#4b382b] sm:text-base">
                Get outfit ideas built from clothes you already own.
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#3b2112]">
                Generate outfits
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </div>
          </Link>

          <Link
            href="/outfit-rescue"
            className="group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-none border border-border/80 bg-[#e7e1d8] p-6 shadow-[0_10px_28px_-18px_rgba(74,37,17,0.3)] sm:bg-[#f6f5f1] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-18px_rgba(74,37,17,0.36)] sm:min-h-[260px] sm:p-7"
          >
            <Image
              src="/images/outfit-rescue-bg.jpg"
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 540px"
              aria-hidden="true"
              className="pointer-events-none object-cover object-right transition-transform duration-500 group-hover:scale-[1.03] sm:brightness-110 sm:saturate-[0.2]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#ece7df]/75 via-[#ece7df]/28 to-transparent sm:bg-[radial-gradient(ellipse_66%_78%_at_50%_50%,rgba(247,246,242,0.9)_0%,rgba(247,246,242,0.42)_64%,transparent_100%)]"
            />
            <div className="relative z-10 flex items-start justify-start">
              <span className="inline-flex items-center rounded-full border border-[#26150c]/12 bg-white/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4a2511] backdrop-blur-xs">
                Quick help
              </span>
            </div>
            <div className="relative z-10 mt-10 max-w-[16rem] sm:max-w-[17rem]">
              <p className="font-editorial text-3xl font-medium leading-tight text-subheading">Outfit Rescue</p>
              <p className="mt-2 text-sm leading-relaxed text-[#4b382b] sm:text-base">
                Stuck on what to wear? Get a fast, practical fix.
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#3b2112]">
                Solve a dilemma
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Recently added wardrobe items */}
      <section className="mt-10 space-y-4 sm:mt-12">
        <div className="flex items-center justify-between">
          <h2 className="font-didone text-2xl uppercase tracking-[0.02em] text-heading">
            Recently added wardrobe items
          </h2>
          <Link
            href="/wardrobe"
            className="inline-flex items-center gap-1 text-sm font-medium text-content hover:text-foreground"
          >
            View all ({data.wardrobe.total})
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {data.wardrobe.items.length === 0 ? (
          <EmptyState
            title="Your digital wardrobe is empty"
            description="Upload your first clothing item and verify its detected attributes to start building outfits."
            action={
              <Button asChild size="sm">
                <Link href="/wardrobe/add">Add your first item</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.wardrobe.items.map((item) => (
              <WardrobeItemCard key={item.id} item={item} compact />
            ))}
          </div>
        )}
      </section>

      {/* Saved outfits */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-didone text-2xl uppercase tracking-[0.02em] text-heading">
            Saved outfits
          </h2>
          <Link
            href="/outfits"
            className="inline-flex items-center gap-1 text-sm font-medium text-content hover:text-foreground"
          >
            Manage saved ({data.savedOutfits.total})
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {data.savedOutfits.items.length === 0 ? (
          <EmptyState
            title="No saved outfits yet"
            description="Save your favorite combinations in AI Stylist so you can schedule them on your calendar later."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {data.savedOutfits.items.slice(0, 2).map((outfit) => (
              <OutfitCard key={outfit.id} outfit={outfit} />
            ))}
          </div>
        )}
      </section>
    </FadeIn>
  );
}
