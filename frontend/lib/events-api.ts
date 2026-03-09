import { apiGet } from "./api";

export interface Event {
  id: number;
  title: string;
  description: string | null;
  eventType: string | null;
  startDate: string;
  endDate: string;
  venueName: string | null;
  city: string | null;
  coverImageUrl: string | null;
  viewCount: number;
}

export async function getEvents(opts?: {
  city?: string;
  type?: string;
  page?: number;
  limit?: number;
}): Promise<{ items: Event[]; meta: { page: number; limit: number; total: number } }> {
  const q = new URLSearchParams();
  if (opts?.city) q.set("city", opts.city);
  if (opts?.type) q.set("type", opts.type);
  if (opts?.page) q.set("page", String(opts.page));
  if (opts?.limit) q.set("limit", String(opts.limit));
  const suffix = q.toString() ? `?${q.toString()}` : "";
  return apiGet(`/events${suffix}`);
}

export async function getEvent(id: number): Promise<Event> {
  return apiGet(`/events/${id}`);
}

export async function getEventListings(
  id: number
): Promise<{ items: import("./listings-api").Listing[] }> {
  return apiGet(`/events/${id}/listings`);
}
