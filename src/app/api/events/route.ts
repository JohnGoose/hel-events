import { NextResponse } from "next/server";
import { buildLinkedEventsURL } from "@/lib/linkedevents";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const allow = new Set([
    "start","end","text","keyword","language","division","location",
    "include","page","page_size","sort","super_event_type",
  ]);

  const forwarded = new URLSearchParams();
  for (const [k, v] of searchParams.entries()) if (allow.has(k)) forwarded.set(k, v);

  if (!forwarded.has("language")) forwarded.set("language", "en");
  if (!forwarded.has("page_size")) forwarded.set("page_size", "50");

  // try WITHOUT start first (some days return zero)
  const primaryUrl = buildLinkedEventsURL("event", forwarded);
  let res = await fetch(primaryUrl, { headers: { Accept: "application/json" }, next: { revalidate: 60 } });
  let data: any = await safeJson(res);

  // Fallback: if empty, try a broader query
  if (!hasItems(data)) {
    const fallback = new URLSearchParams(forwarded);
    fallback.delete("start");
    fallback.set("sort", "start_time"); // nudge results
    const fallbackUrl = buildLinkedEventsURL("event", fallback);
    console.log("[LinkedEvents] fallback:", fallbackUrl);
    res = await fetch(fallbackUrl, { headers: { Accept: "application/json" }, next: { revalidate: 60 } });
    data = await safeJson(res);
  }

  // last resort: return shape with an empty array so the client doesn’t crash
  if (!hasItems(data)) {
    console.warn("[LinkedEvents] no items from API", { meta: data?.meta, count: 0 });
    return NextResponse.json({ results: [], meta: data?.meta ?? null }, { status: 200 });
  }

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

function hasItems(x: any) {
  const arr = x?.data ?? x?.results;
  return Array.isArray(arr) && arr.length > 0;
}
async function safeJson(r: Response) {
  try { return await r.json(); } catch { return null; }
}
