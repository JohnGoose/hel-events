const BASE = "https://api.hel.fi/linkedevents/v1";

export function buildLinkedEventsURL(resource: string, params: URLSearchParams) {
  const u = new URL(`${BASE}/${resource}/`);
  params.forEach((v, k) => u.searchParams.set(k, v));
  return u.toString();
}
