"use client";

import { PullupSkeleton } from "@/components/pullup-skeleton";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, MapPin, Search, Trophy } from "lucide-react";
import { FriendShell, FriendButton, RequestError, requestJSON } from "@/components/friend-ui";

type Place = { id: string; name: string; address: string; lat: number; lng: number; rating?: number };
type Plan = { id: string; title: string; ownerId: string; placeName?: string | null };

export default function DiscoverPage() {
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [selected, setSelected] = useState<Place | null>(null);
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [source, setSource] = useState("");
  const [auth, setAuth] = useState<"loading"|"signed-in"|"guest"|"error">("loading");
  const [plans, setPlans] = useState<Plan[]>([]);
  const [planId, setPlanId] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState("");
  const [saveError, setSaveError] = useState("");
  useEffect(() => {
    Promise.all([requestJSON<{user:{id:string}}>("/api/friend/me"), requestJSON<{plans:Plan[]}>("/api/friend/plans")]).then(([me, result]) => {
      setPlans(result.plans.filter(plan => plan.ownerId === me.user.id));
      setAuth("signed-in");
    }).catch((cause:unknown) => setAuth(cause instanceof RequestError && cause.status === 401 ? "guest" : "error"));
  }, []);
  async function search(event: React.FormEvent) {
    event.preventDefault();
    if (searching) return;
    setSearching(true); setError(""); setSaved(""); setSaveError(""); setSelected(null); setPlaces([]); setSearched(false); setSource("");
    try {
      const result = await requestJSON<{places:Place[]; source?:string; attribution?:string}>(`/api/friend/places?q=${encodeURIComponent(query.trim())}`);
      const valid = result.places.filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180);
      setPlaces(valid); setSearched(true); setSource(result.source || result.attribution || "Map search");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to search places"); }
    finally { setSearching(false); }
  }
  async function saveVenue() {
    if (!selected || !planId || saving) return;
    setSaving(true); setSaveError(""); setSaved("");
    try {
      await requestJSON(`/api/friend/plans/${encodeURIComponent(planId)}`, {method:"PATCH",body:JSON.stringify({action:"place",placeName:selected.name.slice(0,150),placeAddress:selected.address.slice(0,300),placeId:selected.id,latitude:selected.lat,longitude:selected.lng})});
      setPlans(current => current.map(plan => plan.id === planId ? {...plan,placeName:selected.name} : plan));
      setSaved(planId);
    } catch (cause) { setSaveError(cause instanceof Error ? cause.message : "Unable to save venue"); } finally { setSaving(false); }
  }
  return <FriendShell>
    <div className="pullup-page-heading"><div><p>Venue discovery</p><h1>Drop the coordinates.</h1><span>Find a real place for your next link-up and attach it to a meetup.</span></div><Link href="/games" className="friend-btn friend-btn-secondary"><Trophy size={17}/> Public games <ArrowRight size={16}/></Link></div>
    {auth === "guest" ? <div className="friend-card p-6"><h2 className="text-xl font-bold">Sign in to discover venues</h2><Link href="/login?next=%2Fdiscover" className="friend-btn friend-btn-primary mt-4">Sign in</Link></div> : auth === "loading" ? <PullupSkeleton label="Loading venue search…" variant="detail" /> : auth === "error" ? <p role="alert" className="friend-error">Unable to load your account and plans. Refresh to try again.</p> : <>
      <form onSubmit={search} className="v32-venue-search"><label htmlFor="venue-search"><Search size={23}/><span>Where are we going?</span></label><div><input className="friend-input" id="venue-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. badminton courts in Hyderabad" minLength={3} maxLength={120} required disabled={saving}/><FriendButton type="submit" disabled={searching || saving}>{searching ? "Searching…" : "Search venues"}</FriendButton></div><p>Search by name, activity or area. Confirm opening hours and bookings directly with the venue.</p></form>
      {error && <p role="alert" className="friend-error mt-4">{error}</p>}
      <div className="v32-venue-layout mt-5">
        <section className="v32-venue-results">
          <div className="v32-section-head"><h2>{searched ? `${places.length} ${places.length === 1 ? "place" : "places"} found` : "Search results"}</h2>{source && <small>{source}</small>}</div>
          {places.map(place=><button disabled={saving} type="button" key={place.id} aria-pressed={selected?.id===place.id} className="v32-venue-result" onClick={()=>{setSelected(place);setSaved("");setSaveError("");}}><MapPin size={22}/><span><strong>{place.name}</strong><small>{place.address}</small>{place.rating != null && <small>Rating {place.rating}/5</small>}</span><ArrowRight size={17}/></button>)}
          {!places.length && <div className="friend-card p-5 text-sm">{searching ? "Looking for places…" : searched ? "No places found. Try a different area or search term." : "Search a venue to see real locations here."}</div>}
        </section>
        <section className="v32-venue-preview">
          {selected ? <><div className="v32-map"><iframe title={`Map of ${selected.name}`} loading="lazy" referrerPolicy="no-referrer" src={`https://www.openstreetmap.org/export/embed.html?bbox=${selected.lng-.02}%2C${selected.lat-.015}%2C${selected.lng+.02}%2C${selected.lat+.015}&layer=mapnik&marker=${selected.lat}%2C${selected.lng}`}/></div><div className="v32-place-body"><h2>{selected.name}</h2><p>{selected.address}</p><a className="friend-btn friend-btn-secondary" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selected.lat+","+selected.lng)}`}>Open in Google Maps <ExternalLink size={15}/></a><small>Map © OpenStreetMap contributors</small>
          {plans.length ? <div className="v32-save-venue"><label className="friend-label" htmlFor="venue-plan">Attach to a plan you organize</label><select id="venue-plan" className="friend-input" value={planId} disabled={saving} onChange={e=>{setPlanId(e.target.value);setSaved("");setSaveError("");}}><option value="">Choose a plan</option>{plans.map(plan=><option key={plan.id} value={plan.id}>{plan.title}{plan.placeName ? " (replace venue)" : ""}</option>)}</select><FriendButton disabled={!planId||saving} onClick={saveVenue}>{saving?"Saving…":"Save venue to plan"}</FriendButton>{saved && <p role="status">Venue saved. <Link className="underline" href={`/plans/${saved}?tab=place`}>View plan</Link></p>}{saveError && <p role="alert" className="friend-error">{saveError}</p>}</div>:<p>You can attach venues once you <Link className="underline" href="/plans/new">create a plan</Link>.</p>}</div></> : <div className="v32-map-empty"><MapPin size={42}/><h2>Find your spot.</h2><p>Select a search result to open its map, then save it to one of your plans.</p></div>}
        </section>
      </div>
    </>}
  </FriendShell>;
}
