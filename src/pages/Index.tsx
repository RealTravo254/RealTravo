import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu, Search, X, Clock, TrendingUp, MapPin, Globe, Star, Car, Map as MapIcon,
  Tent, BedDouble, Home, Mountain, Compass, ChevronRight, ChevronLeft,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { NavigationDrawer } from "@/components/NavigationDrawer";
import { NotificationBell } from "@/components/NotificationBell";
import { SEOHead } from "@/components/SEOHead";
import { useSearchFocus } from "@/components/PageLayout";
import { supabase } from "@/integrations/supabase/client";
import { useGeolocation } from "@/hooks/useGeolocation";

/* ───────── Config — adjust these to match your routes / categories ───────── */
const ROUTES = {
  listing: (id: string) => `/listing/${id}`, // ← change if your detail route differs
  airportTransfer: "/airport-transfer",
  customTrip: "/custom-trip",
};
const PAGE_SIZE = 12;
const RECENT_KEY = "recent_searches";
const DEFAULT_COUNTRY_ISO = "KE";

const CATS = [
  { key: "accommodation", label: "Stays",      icon: Home,    color: "#7C3AED" },
  { key: "activity",      label: "Activities", icon: Mountain, color: "#0EA5E9" },
  { key: "hotel",         label: "Hotels",     icon: BedDouble, color: "#10B981" },
  { key: "campsite",      label: "Campsites",  icon: Tent,    color: "#F59E0B" },
  { key: "trip",          label: "Tours",      icon: Compass, color: "#EC4899" }, // experiences & guided trips
] as const;
type CatKey = (typeof CATS)[number]["key"];

const TRIP_CATS = ["trip", "guided", "tour", "experience"];
const catMatch = (key: string, x: any) =>
  key === "activity" ? ["activity", "attraction"].includes(x.category)
  : key === "hotel" ? x.category === "hotel"
  : key === "campsite" ? ["campsite", "resort"].includes(x.category)
  : key === "trip" ? TRIP_CATS.includes(x.category)
  : key === "accommodation" ? x.category === "airbnb" || x.accommodation_available
  : x.category === key;

const catLabel = (key: string) => CATS.find(c => c.key === key)?.label ?? key;
const imgOf = (i: any): string | undefined => i.image_url || i.cover_image_url || i.image;

/* ───────── Small pieces ───────── */
const MiniCard = ({ item, onClick }: { item: any; onClick: () => void }) => (
  <button
    onClick={onClick}
    className="w-[62vw] sm:w-[220px] lg:w-[250px] shrink-0 snap-start text-left overflow-hidden rounded-xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow"
  >
    <div className="aspect-[4/3] bg-muted">
      {imgOf(item) && <img src={imgOf(item)} alt={item.title} loading="lazy" className="h-full w-full object-cover" />}
    </div>
    <div className="p-2.5">
      <p className="truncate text-sm font-bold text-foreground">{item.title}</p>
      <p className="truncate text-xs text-muted-foreground">{item.region || item.country}</p>
      {item.rating_avg > 0 && (
        <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-foreground">
          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
          {Number(item.rating_avg).toFixed(1)}
        </p>
      )}
    </div>
  </button>
);

const MiniSkeleton = () => (
  <div className="w-[62vw] sm:w-[220px] lg:w-[250px] shrink-0 overflow-hidden rounded-xl border border-border bg-card">
    <Skeleton className="aspect-[4/3] w-full rounded-none" />
    <div className="space-y-2 p-2.5"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>
  </div>
);

const ListCard = ({ item, onClick }: { item: any; onClick: () => void }) => (
  <button
    onClick={onClick}
    className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm hover:shadow-md transition-shadow"
  >
    <div className="aspect-[2/1] bg-muted">
      {imgOf(item) && <img src={imgOf(item)} alt={item.title} loading="lazy" className="h-full w-full object-cover" />}
    </div>
    <div className="flex flex-1 flex-col gap-1 p-3">
      <p className="truncate text-base font-bold text-foreground">{item.title}</p>
      <p className="flex items-center gap-1 truncate text-sm text-muted-foreground">
        <MapPin className="h-3.5 w-3.5 shrink-0" />{[item.location_name, item.region, item.country].filter(Boolean).join(", ")}
      </p>
      {item.rating_avg > 0 && (
        <p className="flex items-center gap-1 text-sm font-semibold">
          <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />{Number(item.rating_avg).toFixed(1)}
        </p>
      )}
    </div>
  </button>
);

const Rail = ({ title, icon: Icon, color, data, loading, onOpen }: {
  title: string; icon: any; color?: string; data: any[]; loading: boolean; onOpen: (id: string) => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  const arrow = "hidden md:flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card shadow-sm hover:bg-muted transition-colors";
  return (
    <section className="mb-6 md:mb-9">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-foreground md:text-xl">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: `${color || "#0EA5E9"}1F` }}>
            <Icon className="h-[18px] w-[18px]" style={{ color: color || "hsl(var(--primary))" }} />
          </span>
          {title}
        </h2>
        <div className="flex gap-2">
          <button className={arrow} onClick={() => scroll(-1)} aria-label="Scroll left"><ChevronLeft className="h-4 w-4" /></button>
          <button className={arrow} onClick={() => scroll(1)} aria-label="Scroll right"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
      <div ref={ref} className="-mx-4 flex gap-3 overflow-x-auto scroll-smooth px-4 pb-2 scrollbar-hide snap-x snap-mandatory md:mx-0 md:gap-4 md:px-0">
        {loading || data.length === 0
          ? [...Array(5)].map((_, i) => <MiniSkeleton key={i} />)
          : data.map(i => <MiniCard key={i.id} item={i} onClick={() => onOpen(i.id)} />)}
      </div>
    </section>
  );
};

/* ───────── Page ───────── */
const Index = () => {
  const navigate = useNavigate();
  const { position, requestLocation } = useGeolocation();
  const { setSearchFocused } = useSearchFocus();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [focus, setFocusLocal] = useState(false);
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CatKey | null>(null);

  const [rows, setRows] = useState<any[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");

  const [top, setTop] = useState<any[] | null>(null);
  const [where, setWhere] = useState("");

  const [recent, setRecent] = useState<string[]>([]);
  const [popular, setPopular] = useState<string[]>([]);
  const [locs, setLocs] = useState<string[]>([]);
  const [places, setPlaces] = useState<any[]>([]);
  const [sugg, setSugg] = useState<any[]>([]);

  const setFocus = useCallback((v: boolean) => { setFocusLocal(v); setSearchFocused(v); }, [setSearchFocused]);
  const openListing = useCallback((id: string) => navigate(ROUTES.listing(id)), [navigate]);

  useEffect(() => { requestLocation(); }, [requestLocation]);

  /* Top rated: near the user if we have a position, else in their country */
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (position) {
          const { data, error } = await supabase.rpc("top_rated_near", {
            p_lat: position.latitude, p_lng: position.longitude, p_radius_km: 300, lim: 80,
          });
          if (error) throw error;
          if (data?.length) { if (active) { setTop(data); setWhere("near you"); } return; }
        }
        const iso = navigator.language?.split("-")[1]?.toUpperCase() || DEFAULT_COUNTRY_ISO;
        const { data: c } = await supabase.from("countries").select("name").eq("iso_code", iso).maybeSingle();
        let query = supabase.from("listing_cards").select("*").order("rating_avg", { ascending: false }).limit(80);
        if (c?.name) query = query.eq("country", c.name);
        const { data, error } = await query;
        if (error) throw error;
        if (active) { setTop(data || []); setWhere(c?.name ? `in ${c.name}` : ""); }
      } catch (e: any) {
        console.warn("Could not load top-rated listings:", e.message);
        if (active) setTop([]);
      }
    })();
    return () => { active = false; };
  }, [position]);

  /* Search panel data */
  useEffect(() => {
    if (!focus) return;
    try { setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) || "[]")); } catch { setRecent([]); }
    supabase.rpc("popular_searches", { lim: 6 }).then(({ data }) => setPopular((data || []).map((x: any) => x.term)));
    supabase.rpc("popular_locations", { lim: 8 }).then(({ data }) => setLocs((data || []).map((x: any) => x.label)));
    supabase.from("listing_cards").select("id,title,category,region").order("rating_avg", { ascending: false }).limit(5)
      .then(({ data }) => setPlaces(data || []));
  }, [focus]);

  useEffect(() => {
    const t = text.trim();
    if (t.length < 2) { setSugg([]); return; }
    const h = setTimeout(async () => {
      const { data } = await supabase.rpc("search_suggestions", { q: t, lim: 10 });
      setSugg(data || []);
    }, 200);
    return () => clearTimeout(h);
  }, [text]);

  const addRecent = (t: string) => {
    const term = t.trim();
    if (term.length < 2) return;
    try {
      const cur: string[] = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      const next = [term, ...cur.filter(x => x.toLowerCase() !== term.toLowerCase())].slice(0, 8);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch { /* storage unavailable */ }
    supabase.rpc("log_search", { p_term: term });
  };
  const closeSearch = () => setFocus(false);
  const pickTerm = (t: string) => { setText(t); setQ(t); addRecent(t); closeSearch(); };
  const pickListing = (id: string, title: string) => { addRecent(title); closeSearch(); openListing(id); };
  const submit = () => { setQ(text); addRecent(text); closeSearch(); };
  const clearRecent = () => { localStorage.removeItem(RECENT_KEY); setRecent([]); };

  /* Main list */
  const load = useCallback(async () => {
    setLoading(true); setListError("");
    let query = supabase.from("listing_cards").select("*")
      .order("is_prioritized", { ascending: false }).order("rating_avg", { ascending: false })
      .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
    if (cat === "accommodation") query = query.or("category.eq.airbnb,accommodation_available.eq.true").neq("category", "attraction");
    else if (cat === "activity") query = query.in("category", ["activity", "attraction"]);
    else if (cat === "hotel") query = query.eq("category", "hotel");
    else if (cat === "campsite") query = query.in("category", ["campsite", "resort"]);
    else if (cat === "trip") query = query.in("category", TRIP_CATS);
    if (q.trim()) {
      const t = q.trim().replace(/[,()%]/g, " ");
      query = query.or(`title.ilike.%${t}%,region.ilike.%${t}%,country.ilike.%${t}%,location_name.ilike.%${t}%`);
    }
    try {
      const { data, error } = await query;
      if (error) throw error;
      setHasMore((data || []).length > PAGE_SIZE);
      setRows((data || []).slice(0, PAGE_SIZE));
    } catch (e: any) {
      console.warn("Could not load listings:", e.message);
      setRows([]); setHasMore(false); setListError(e.message || "Please try again.");
    } finally { setLoading(false); }
  }, [q, cat, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(0); }, [q, cat]);

  /* Rails */
  const suffix = where ? ` ${where}` : "";
  const rails = useMemo(() => {
    if (q || cat === "accommodation") return [];
    const topLoading = top === null;
    const list = top || [];
    if (cat) {
      const c = CATS.find(x => x.key === cat)!;
      return [{ title: `Top rated ${catLabel(cat).toLowerCase()}${suffix}`, icon: c.icon, color: c.color,
        data: list.filter(x => catMatch(cat, x)).slice(0, 10), loading: topLoading }];
    }
    return [
      { title: `Top rated${suffix}`, icon: Star, color: undefined, data: list.slice(0, 10), loading: topLoading },
      ...CATS.map(c => ({ title: `${c.label} · top rated${suffix}`, icon: c.icon, color: c.color,
        data: list.filter(x => catMatch(c.key, x)).slice(0, 10), loading: topLoading })),
    ];
  }, [q, cat, top, suffix]);

  /* ───── Search panel ───── */
  const Row = ({ icon: Icon, label, sub, onClick }: any) => (
    <button onClick={onClick} className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-muted/50">
      <Icon className="h-5 w-5 shrink-0 text-muted-foreground" />
      <span className="flex-1 truncate text-foreground">{label}</span>
      {sub && <span className="text-xs text-muted-foreground">{sub}</span>}
    </button>
  );
  const Section = ({ title, action, children }: any) => (
    <div className="mb-4">
      <div className="flex items-center border-b border-border pb-1">
        <h3 className="flex-1 font-extrabold text-foreground">{title}</h3>{action}
      </div>
      {children}
    </div>
  );
  const typing = text.trim().length >= 2;
  const locSugg = sugg.filter(s => s.kind !== "listing");
  const listSugg = sugg.filter(s => s.kind === "listing");

  const searchPanel = (
    <div className="container mx-auto max-w-2xl px-4 pb-10 pt-4">
      <div className="flex items-center gap-3">
        <div className="flex h-12 flex-1 items-center gap-2 rounded-full border border-border bg-card px-4">
          <Search className="h-5 w-5 text-muted-foreground" />
          <input
            autoFocus
            value={text}
            onChange={e => { setText(e.target.value); if (!e.target.value) setQ(""); }}
            onKeyDown={e => e.key === "Enter" && submit()}
            placeholder="Search — place, region, country"
            className="flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
          />
          {text && <button onClick={() => { setText(""); setQ(""); }} aria-label="Clear"><X className="h-5 w-5 text-muted-foreground" /></button>}
        </div>
        <button onClick={closeSearch} className="font-bold text-primary">Cancel</button>
      </div>

      <div className="mt-4">
        {!typing ? (
          <>
            {recent.length > 0 && (
              <Section title="Recent searches" action={<button onClick={clearRecent} className="text-primary">Clear</button>}>
                {recent.map(t => <Row key={t} icon={Clock} label={t} onClick={() => pickTerm(t)} />)}
              </Section>
            )}
            {popular.length > 0 && <Section title="Most searched">{popular.map(t => <Row key={t} icon={TrendingUp} label={t} onClick={() => pickTerm(t)} />)}</Section>}
            {locs.length > 0 && <Section title="Locations">{locs.map(t => <Row key={t} icon={MapPin} label={t} onClick={() => pickTerm(t)} />)}</Section>}
            {places.length > 0 && <Section title="Places">{places.map(p => <Row key={p.id} icon={Star} label={p.title} sub={p.region} onClick={() => pickListing(p.id, p.title)} />)}</Section>}
          </>
        ) : (
          <>
            {locSugg.length > 0 && <Section title="Locations">{locSugg.map((s, i) => <Row key={i} icon={s.kind === "destination" ? Globe : MapPin} label={s.label} onClick={() => pickTerm(s.label)} />)}</Section>}
            {listSugg.length > 0 && <Section title="Places">{listSugg.map((s, i) => <Row key={i} icon={Star} label={s.label} sub={s.category ? catLabel(s.category) : ""} onClick={() => pickListing(s.listing_id, s.label)} />)}</Section>}
            {sugg.length === 0 && <p className="my-5 text-center text-sm text-muted-foreground">No suggestions. Press Enter to search for “{text}”.</p>}
          </>
        )}
      </div>
    </div>
  );

  /* ───── Page ───── */
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Realtravo - Accommodation, trips, experiences & adventures"
        description="Discover and book exciting trips, stays and adventure experiences. Your gateway to unforgettable travel."
        canonical="https://realtravo.com/"
        ogImage="https://realtravo.com/fulllogo.png"
        jsonLd={{
          "@context": "https://schema.org", "@type": "WebSite", name: "Realtravo", url: "https://realtravo.com",
          potentialAction: { "@type": "SearchAction", target: "https://realtravo.com/?q={search_term_string}", "query-input": "required name=search_term_string" },
        }}
      />

      {/* Mobile top bar */}
      {!focus && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex items-center justify-between px-4 md:hidden"
          style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 10px)", paddingBottom: 10 }}>
          <div className="pointer-events-auto rounded-xl" style={{ backgroundColor: "rgba(0,0,0,0.65)", backdropFilter: "blur(14px)" }}>
            <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
              <SheetTrigger asChild>
                <button className="flex h-9 w-9 items-center justify-center text-white" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
              </SheetTrigger>
              <SheetContent side="left" className="h-screen w-[80vw] max-w-sm border-none p-0">
                <NavigationDrawer onClose={() => setDrawerOpen(false)} />
              </SheetContent>
            </Sheet>
          </div>
          <div className="pointer-events-auto rounded-xl [&_button]:h-9 [&_button]:w-9 [&_button]:text-white"
            style={{ backgroundColor: "rgba(0,0,0,0.65)", backdropFilter: "blur(14px)" }}>
            <NotificationBell />
          </div>
        </div>
      )}

      {focus ? searchPanel : (
        <main className="container mx-auto max-w-7xl px-4 pb-14 pt-16 md:px-8 md:pt-8">
          {/* Search bar (opens the search panel) */}
          <button onClick={() => setFocus(true)}
            className="mx-auto flex h-[50px] w-full max-w-2xl items-center gap-2 rounded-full border border-border bg-card px-4 text-left shadow-sm transition-shadow hover:shadow-md md:h-14 md:px-6">
            <Search className="h-5 w-5 text-muted-foreground" />
            <span className={`flex-1 truncate ${q ? "text-foreground" : "text-muted-foreground"}`}>{q || "Search — place, region, country"}</span>
            {q && (
              <span role="button" aria-label="Clear search" onClick={e => { e.stopPropagation(); setText(""); setQ(""); }}>
                <X className="h-5 w-5 text-muted-foreground" />
              </span>
            )}
          </button>

          {/* Categories */}
          <div className="mt-4 grid grid-cols-5 gap-1 md:mt-6 md:flex md:flex-wrap md:justify-center md:gap-3">
            {CATS.map(c => {
              const active = cat === c.key;
              return (
                <button key={c.key} onClick={() => setCat(active ? null : c.key)} className="flex flex-col items-center py-1.5 md:flex-row md:gap-2.5 md:rounded-full md:border md:border-border md:bg-card md:py-2 md:pl-2.5 md:pr-5 md:shadow-sm md:hover:shadow-md md:transition-shadow">
                  <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full transition-all"
                    style={{ backgroundColor: active ? c.color : `${c.color}1F`, border: active ? "none" : `1px solid ${c.color}55`, boxShadow: active ? `0 3px 8px ${c.color}59` : "none" }}>
                    <c.icon className="h-6 w-6" style={{ color: active ? "#fff" : c.color }} />
                  </span>
                  <span className="mt-1 text-[11px] font-extrabold md:mt-0 md:text-sm" style={{ color: active ? c.color : undefined }}>{c.label}</span>
                </button>
              );
            })}
          </div>

          {/* Services */}
          <div className="mx-auto mb-6 mt-4 grid max-w-3xl grid-cols-1 gap-2.5 sm:grid-cols-2 md:mb-9 md:mt-7 md:gap-4">
            {[
              { icon: Car, title: "Airport transfer", sub: "Airport pickup", color: "#0B4F6C", to: ROUTES.airportTransfer },
              { icon: MapIcon, title: "Custom trip", sub: "Plan your trip", color: "#E8890C", to: ROUTES.customTrip },
            ].map(s => (
              <Link key={s.title} to={s.to} className="flex items-center rounded-[18px] px-3.5 py-3.5 text-white shadow-md"
                style={{ backgroundColor: s.color }}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20"><s.icon className="h-[22px] w-[22px]" /></span>
                <span className="ml-2.5 flex-1 min-w-0">
                  <span className="block truncate text-sm font-extrabold">{s.title}</span>
                  <span className="block truncate text-[11px] text-white/85">{s.sub}</span>
                </span>
                <ChevronRight className="h-[18px] w-[18px] text-white/90" />
              </Link>
            ))}
          </div>

          {/* Rails */}
          {rails.map(r => <Rail key={r.title} {...r} onOpen={openListing} />)}

          {/* Main list */}
          <h2 className="mb-4 mt-2 text-lg font-extrabold tracking-tight text-foreground md:text-2xl">
            {q ? `Results for “${q}”` : cat ? catLabel(cat) : "All places"}
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {[...Array(PAGE_SIZE / 2)].map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-2xl" />)}
            </div>
          ) : rows.length === 0 ? (
            <div className="my-10 flex flex-col items-center gap-3 text-center text-muted-foreground">
              <p>{listError ? `Could not load places: ${listError}` : "No places found."}</p>
              {listError && <button onClick={load} className="rounded-full border border-border px-5 py-2 text-sm font-bold text-foreground">Try again</button>}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {rows.map(item => <ListCard key={item.id} item={item} onClick={() => openListing(item.id)} />)}
            </div>
          )}

          {(page > 0 || hasMore) && (
            <div className="mt-6 flex items-center justify-center gap-4">
              <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
                className="flex items-center gap-1 rounded-full border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40">
                <ChevronLeft className="h-4 w-4" />Previous
              </button>
              <span className="text-sm text-muted-foreground">Page {page + 1}</span>
              <button disabled={!hasMore} onClick={() => setPage(p => p + 1)}
                className="flex items-center gap-1 rounded-full border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40">
                Next<ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </main>
      )}
    </div>
  );
};

export default Index;g