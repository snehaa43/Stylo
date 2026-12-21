"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  CloudSun,
  LifeBuoy,
  Lightbulb,
  Loader2,
  LocateFixed,
  MapPin,
  MapPinOff,
  Plus,
  Shirt,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import type { WeatherSnapshot } from "@/types/domain";

type LocationStatus =
  | "detecting"
  | "granted"
  | "denied"
  | "unavailable"
  | "manual";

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

  const dailyOutfit = data.savedOutfits.items[0] ?? null;
  const firstGap = data.insights.wardrobeGaps[0] ?? null;

  return (
    <FadeIn className="space-y-8">
      <PageHeader
        title={`Hello, ${displayName}`}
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

      {/* Top row: Daily outfit suggestion + honest weather summary */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {dailyOutfit ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Daily outfit suggestion
                </h2>
                <Link
                  href="/stylist"
                  className="text-xs font-medium text-foreground hover:underline"
                >
                  Generate new →
                </Link>
              </div>
              <OutfitCard outfit={dailyOutfit} />
            </div>
          ) : (
            <EmptyState
              icon={Sparkles}
              title="No daily outfit suggestion yet"
              description="Add items to your wardrobe and generate a look in AI Stylist to see personalized suggestions using clothes you actually own."
              action={
                <Button asChild size="sm">
                  <Link href="/stylist">Go to AI Stylist</Link>
                </Button>
              }
            />
          )}
        </div>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CloudSun
                    className="h-4 w-4 text-accent-foreground"
                    aria-hidden="true"
                  />
                  Weather summary
                </CardTitle>
                <CardDescription>
                  Used as context for styling when available
                </CardDescription>
              </div>
              <button
                type="button"
                onClick={detectLocationWeather}
                disabled={weatherLoading}
                title="Detect my current location"
                aria-label="Detect my current location"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                <LocateFixed
                  className={weatherLoading ? "h-3.5 w-3.5 animate-pulse" : "h-3.5 w-3.5"}
                  aria-hidden="true"
                />
              </button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {locationStatus === "detecting" || (weatherLoading && !weather) ? (
              <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-4 text-xs text-muted-foreground">
                <Loader2
                  className="h-4 w-4 shrink-0 animate-spin text-accent-foreground"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-medium text-foreground">
                    Detecting your location…
                  </p>
                  <p className="mt-0.5">
                    Allow location access for automatic live weather, or enter your city below.
                  </p>
                </div>
              </div>
            ) : weather?.available ? (
              <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-editorial text-3xl font-medium text-foreground">
                    {weather.temperatureC}°C
                  </span>
                  <Badge variant="sage">{weather.condition}</Badge>
                </div>
                <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <MapPin
                    className="h-3.5 w-3.5 text-accent-foreground"
                    aria-hidden="true"
                  />
                  <span>{weather.location}</span>
                  <span className="font-normal text-muted-foreground">
                    · {locationStatus === "granted" ? "Auto-detected" : "Manual"}
                  </span>
                </p>
                {weather.advisory ? (
                  <p className="text-xs text-muted-foreground">
                    {weather.advisory}
                  </p>
                ) : null}
                <p className="text-[11px] text-muted-foreground">
                  Source: {weather.source ?? "Weather API"}
                </p>
              </div>
            ) : locationStatus === "denied" || locationStatus === "unavailable" ? (
              <div
                role="status"
                className="rounded-xl border border-dashed border-border bg-accent/45 p-4 text-xs leading-relaxed text-muted-foreground"
              >
                <p className="flex items-center gap-1.5 font-medium text-foreground">
                  <MapPinOff
                    className="h-3.5 w-3.5 text-accent-foreground"
                    aria-hidden="true"
                  />
                  {locationStatus === "denied"
                    ? "Location permission not granted"
                    : "Enter your location manually"}
                </p>
                <p className="mt-1">
                  {locationMessage ??
                    "Enter your city manually below to view live weather. Stylo never fabricates weather conditions."}
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-muted/35 p-4 text-xs leading-relaxed text-muted-foreground">
                <p className="font-medium text-foreground">
                  Forecast unavailable
                </p>
                <p className="mt-1">
                  {weather?.reasonUnavailable ??
                    "Location or forecast data is unavailable. Stylo never fabricates weather conditions."}
                </p>
              </div>
            )}

            <form onSubmit={handleWeatherLookup} className="space-y-2">
              <div className="flex gap-2">
                <Input
                  ref={cityInputRef}
                  value={cityInput}
                  onChange={(e) => {
                    setCityInput(e.target.value);
                    if (manualError) setManualError(null);
                  }}
                  placeholder={
                    profileCity
                      ? `City (e.g. ${profileCity})`
                      : "Enter city (e.g. Bengaluru)"
                  }
                  aria-label="Manual city for weather lookup"
                  className="h-9 text-xs"
                />
                <Button
                  type="submit"
                  size="sm"
                  variant={
                    locationStatus === "denied" || locationStatus === "unavailable"
                      ? "default"
                      : "outline"
                  }
                  disabled={weatherLoading}
                >
                  {weatherLoading ? "Checking…" : "Check"}
                </Button>
              </div>
              {manualError ? (
                <p className="text-[11px] text-destructive">{manualError}</p>
              ) : null}
            </form>
          </CardContent>
        </Card>
      </section>

      {/* Quick access + single wardrobe insight/reminder */}
      <section className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick access</CardTitle>
            <CardDescription>
              Jump directly to styling or immediate outfit help
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <Link
              href="/stylist"
              className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <span className="flex items-center gap-3">
                <Sparkles className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                AI Stylist — Generate outfits
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </Link>
            <Link
              href="/outfit-rescue"
              className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <span className="flex items-center gap-3">
                <LifeBuoy className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                Outfit Rescue — Solve a styling dilemma
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb
                className="h-4 w-4 text-accent-foreground"
                aria-hidden="true"
              />
              Wardrobe insight
            </CardTitle>
            <CardDescription>
              {data.insights.availableItems} of {data.insights.totalItems} items
              currently available
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {firstGap ? (
              <div className="rounded-xl border border-border bg-muted/40 p-4">
                <p className="font-medium text-foreground">
                  Potential gap: {firstGap.category}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {firstGap.evidence} {firstGap.impact}
                </p>
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-muted-foreground">
                Log worn outfits in Calendar or History to unlock utilization
                and cost-per-wear insights based on real wear events.
              </p>
            )}
            <Link
              href="/wardrobe-insights"
              className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline"
            >
              View full Wardrobe Insights
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>
      </section>

      {/* Recently added wardrobe items */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-editorial text-2xl font-medium text-foreground">
            <Shirt className="h-5 w-5 text-accent-foreground" aria-hidden="true" />
            Recently added wardrobe items
          </h2>
          <Link
            href="/wardrobe"
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            View all ({data.wardrobe.total}) →
          </Link>
        </div>

        {data.wardrobe.items.length === 0 ? (
          <EmptyState
            icon={Shirt}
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
          <h2 className="flex items-center gap-2 font-editorial text-2xl font-medium text-foreground">
            <Bookmark className="h-5 w-5 text-accent-foreground" aria-hidden="true" />
            Saved outfits
          </h2>
          <Link
            href="/outfits"
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Manage saved ({data.savedOutfits.total}) →
          </Link>
        </div>

        {data.savedOutfits.items.length === 0 ? (
          <EmptyState
            icon={Bookmark}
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
