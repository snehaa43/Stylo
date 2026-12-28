import type { WeatherSnapshot } from "@/types/domain";

export interface WeatherLookupParams {
  location?: string;
  lat?: number;
  lon?: number;
}

export interface WeatherProvider {
  name: string;
  fetchWeather(params: WeatherLookupParams): Promise<WeatherSnapshot>;
}

function unavailableWeather(
  reason: string,
  location: string | null = null
): WeatherSnapshot {
  return {
    available: false,
    location,
    temperatureC: null,
    condition: null,
    humidityPercent: null,
    advisory: null,
    source: null,
    observedAt: null,
    reasonUnavailable: reason,
  };
}

function buildClothingAdvisory(
  tempC: number,
  condition: string,
  humidity: number | null
): string {
  const lower = condition.toLowerCase();
  if (lower.includes("rain") || lower.includes("drizzle")) {
    return "Rain expected — prefer breathable quick-dry fabrics and closed or water-resistant footwear.";
  }
  if (tempC >= 30 || (tempC >= 27 && (humidity ?? 0) >= 70)) {
    return "Warm and humid — cotton or linen silhouettes with light layers will stay comfortable.";
  }
  if (tempC <= 18) {
    return "Cool conditions — consider an overshirt, light jacket, or structured layer.";
  }
  return "Mild conditions — breathable everyday layers should feel comfortable.";
}

/**
 * Default WeatherProvider using OpenWeatherMap Current Weather API (server-side
 * WEATHER_API_KEY only). Swappable via `setWeatherProvider()`.
 * Never fabricates weather when API key, location, or upstream data is missing
 * (PRD §7.5 acceptance criteria).
 */
const openWeatherMapProvider: WeatherProvider = {
  name: "OpenWeatherMap",
  async fetchWeather(params) {
    const apiKey = process.env.WEATHER_API_KEY?.trim();
    if (!apiKey) {
      return unavailableWeather(
        "Weather provider is not configured (WEATHER_API_KEY not set). Enter a manual weather override if needed.",
        params.location ?? null
      );
    }

    if (!params.location && (params.lat === undefined || params.lon === undefined)) {
      return unavailableWeather(
        "Location is not set. Enter a city or allow location access to view a forecast."
      );
    }

    const query = new URLSearchParams({
      appid: apiKey,
      units: "metric",
    });
    if (params.lat !== undefined && params.lon !== undefined) {
      query.set("lat", String(params.lat));
      query.set("lon", String(params.lon));
    } else if (params.location) {
      query.set("q", params.location);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?${query.toString()}`,
        {
          signal: controller.signal,
          cache: "no-store",
        }
      );

      if (!response.ok) {
        return unavailableWeather(
          "Could not retrieve forecast for that location right now. You can enter a manual weather override instead.",
          params.location ?? null
        );
      }

      const json = (await response.json()) as {
        name?: string;
        main?: { temp?: number; humidity?: number };
        weather?: { main?: string; description?: string }[];
      };

      const temp = json.main?.temp;
      if (typeof temp !== "number" || !Number.isFinite(temp)) {
        return unavailableWeather(
          "Weather provider returned incomplete data.",
          params.location ?? null
        );
      }

      const roundedTemp = Math.round(temp);
      const condition =
        json.weather?.[0]?.description || json.weather?.[0]?.main || "Clear";
      const humidity =
        typeof json.main?.humidity === "number" ? json.main.humidity : null;

      return {
        available: true,
        location: json.name || params.location || "Selected location",
        temperatureC: roundedTemp,
        condition,
        humidityPercent: humidity,
        advisory: buildClothingAdvisory(roundedTemp, condition, humidity),
        source: "OpenWeatherMap",
        observedAt: new Date().toISOString(),
      };
    } catch {
      return unavailableWeather(
        "Weather service timed out or could not be reached. Styling still works without live weather.",
        params.location ?? null
      );
    } finally {
      clearTimeout(timeout);
    }
  },
};

let activeWeatherProvider: WeatherProvider = openWeatherMapProvider;

const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;
const weatherCache = new Map<
  string,
  { snapshot: WeatherSnapshot; expiresAt: number }
>();

function getWeatherCacheKey(params: WeatherLookupParams): string | null {
  if (params.lat !== undefined && params.lon !== undefined) {
    return `geo:${params.lat.toFixed(2)},${params.lon.toFixed(2)}`;
  }
  const city = params.location?.trim().toLowerCase();
  return city ? `city:${city}` : null;
}

export function setWeatherProviderForTest(provider: WeatherProvider | null) {
  activeWeatherProvider = provider ?? openWeatherMapProvider;
  weatherCache.clear();
}

export async function getWeatherSnapshot(
  params: WeatherLookupParams
): Promise<WeatherSnapshot> {
  const key = getWeatherCacheKey(params);
  if (key && process.env.WEATHER_API_KEY?.trim()) {
    const hit = weatherCache.get(key);
    if (hit && Date.now() < hit.expiresAt) {
      return hit.snapshot;
    }
  }

  const snapshot = await activeWeatherProvider.fetchWeather(params);
  if (key && snapshot.available) {
    if (weatherCache.size > 100) {
      weatherCache.clear();
    }
    weatherCache.set(key, {
      snapshot,
      expiresAt: Date.now() + WEATHER_CACHE_TTL_MS,
    });
  }
  return snapshot;
}
