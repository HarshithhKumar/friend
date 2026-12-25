import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { jsonError } from "@/lib/friend-api";
export async function GET(request: Request) {
  if (!(await getSessionUser())) return jsonError("Sign in first", 401);
  const params = new URL(request.url).searchParams,
    lat = Number(params.get("lat")),
    lon = Number(params.get("lon"));
  if (
    !params.has("lat") ||
    !params.has("lon") ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    Math.abs(lat) > 90 ||
    Math.abs(lon) > 180
  )
    return jsonError("Invalid coordinates");
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lon));
  url.searchParams.set(
    "daily",
    "precipitation_probability_max,temperature_2m_max,weather_code",
  );
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("forecast_days", "7");
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(6500) });
    if (!r.ok) return jsonError("Forecast temporarily unavailable", 503);
    const data = await r.json();
    return NextResponse.json({
      daily: data.daily,
      timezone: data.timezone,
      source: "Open-Meteo (forecast, not a guarantee)",
    });
  } catch {
    return jsonError("Forecast unavailable", 503);
  }
}
