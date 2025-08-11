import MapClient from "@/app/components/MapClient";
import EventsForm from "@/app/components/SearchForm";

async function fetchEvents(params: Record<string, string>) {
  const usp = new URLSearchParams(params);
  const base = process.env.NEXT_PUBLIC_BASE_URL || "";
  const res = await fetch(`${base}/api/events?${usp.toString()}`, { cache: "no-store" });
  const data = await res.json();
  return data?.data || data?.results || [];
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const sp = await searchParams;

  const params = {
    start: sp.start || "",
    language: sp.language || "en",
    text: sp.text || "",
    keyword: sp.keyword || "",
    page_size: sp.page_size || "50",
    include: sp.include || "location", // important for coords
  };

  const events = await fetchEvents(params);

  {!events.length && (
  <div className="rounded-xl bg-yellow-50 border border-yellow-200 p-3 text-sm">
    No events from the API for this filter. Try clearing search/keyword or widening the date range.
  </div>
)}


  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Helsinki Events — Live Map</h1>
      <p className="text-sm opacity-80">Powered by the City of Helsinki Linked Events API</p>
      <EventsForm defaultParams={params} />
      <MapClient events={events} />
    </main>
  );
}
