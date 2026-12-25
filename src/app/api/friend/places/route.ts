import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { jsonError } from "@/lib/friend-api";
import { getGooglePlacesKey } from "@/lib/google-config";
// Fallback search for places without a Google API key. No claims of bookable venue availability.
const cache = new Map<string, { at: number; data: unknown }>();
let lastRequest = 0;
export async function GET(request: Request) {
  if (!(await getSessionUser())) return jsonError("Sign in first", 401);
  const q = new URL(request.url).searchParams.get("q")?.trim() || "";
  if (q.length < 3 || q.length > 120)
    return jsonError("Search must be 3–120 characters");
  const key = q.toLowerCase();
  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < 600000)
    return NextResponse.json({ places: cached.data });
  const googleKey = getGooglePlacesKey();
  if (googleKey) {
    try {
      const r = await fetch(
        "https://places.googleapis.com/v1/places:searchText",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": googleKey,
            "X-Goog-FieldMask":
              "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.googleMapsUri",
          },
          body: JSON.stringify({ textQuery: q, maxResultCount: 7 }),
          signal: AbortSignal.timeout(6500),
        },
      );
      if (r.ok) {
        const data = (await r.json()) as {
          places?: {
            id: string;
            displayName: { text: string };
            formattedAddress: string;
            location: { latitude: number; longitude: number };
            rating?: number;
            googleMapsUri?: string;
          }[];
        };
        const places = (data.places || []).map((x) => ({
          id: x.id,
          name: x.displayName?.text || "Venue",
          address: x.formattedAddress,
          lat: x.location.latitude,
          lng: x.location.longitude,
          rating: x.rating,
          googleMapsUri: x.googleMapsUri,
        }));
        if (cache.size > 300) cache.clear();
        cache.set(key, { at: Date.now(), data: places });
        return NextResponse.json({ places, source: "Google Places" });
      }
    } catch {
      /* Fall through to OpenStreetMap for resilience. */
    }
  }
  if (Date.now() - lastRequest < 1100)
    return jsonError("Please retry in a moment", 429);
  lastRequest = Date.now();
  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", q);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("limit", "7");
    url.searchParams.set("addressdetails", "1");
    const r = await fetch(url, {
      headers: {
        "User-Agent":
          "FriendMeetupPlanner/1.0 (educational project; https://github.com/HarshithhKumar/friend)",
        "Accept-Language": "en",
      },
      signal: AbortSignal.timeout(6500),
    });
    if (!r.ok) return jsonError("Map search unavailable", 503);
    const results = (await r.json()) as {
      place_id: number;
      display_name: string;
      lat: string;
      lon: string;
      type: string;
    }[];
    const places = results.map((x) => ({
      id: String(x.place_id),
      name: x.display_name.split(",")[0],
      address: x.display_name,
      lat: Number(x.lat),
      lng: Number(x.lon),
      type: x.type,
    }));
    if (cache.size > 300) cache.clear();
    cache.set(key, { at: Date.now(), data: places });
    return NextResponse.json({
      places,
      attribution: "© OpenStreetMap contributors",
    });
  } catch {
    return jsonError("Unable to search locations", 503);
  }
}
