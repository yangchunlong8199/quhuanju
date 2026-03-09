export interface Event {
  id: number;
  title: string;
  description: string | null;
  eventType: string | null;
  startDate: string;
  endDate: string;
  venueName: string | null;
  address: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  coverImageUrl: string | null;
  viewCount: number;
  createdAt: string;
}

export interface EventRow {
  id: number;
  title: string;
  description: string | null;
  event_type: string | null;
  start_date: string;
  end_date: string;
  venue_name: string | null;
  address: string | null;
  city: string | null;
  latitude: string | null;
  longitude: string | null;
  cover_image_url: string | null;
  view_count: number;
  created_at: Date;
}

export function rowToEvent(row: EventRow): Event {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    eventType: row.event_type,
    startDate: row.start_date,
    endDate: row.end_date,
    venueName: row.venue_name,
    address: row.address,
    city: row.city,
    latitude: row.latitude ? parseFloat(row.latitude) : null,
    longitude: row.longitude ? parseFloat(row.longitude) : null,
    coverImageUrl: row.cover_image_url,
    viewCount: row.view_count,
    createdAt: row.created_at.toISOString(),
  };
}
