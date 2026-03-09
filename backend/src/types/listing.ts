export interface Listing {
  id: number;
  userId: number;
  title: string;
  description: string | null;
  address: string;
  city: string;
  district: string | null;
  latitude: number;
  longitude: number;
  propertyType: string | null;
  roomType: string | null;
  maxGuests: number;
  bedroomCount: number;
  bedCount: number;
  bathroomCount: number;
  amenities: string[];
  coverImageUrl: string | null;
  imageUrls: string[];
  isAvailable: boolean;
  availability: string[]; // 可换日期 ["2026-05-01", ...]
  houseRules: string | null;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  status: string;
}

export interface ListingRow {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  address: string;
  city: string;
  district: string | null;
  latitude: string;
  longitude: string;
  property_type: string | null;
  room_type: string | null;
  max_guests: number;
  bedroom_count: number;
  bed_count: number;
  bathroom_count: string;
  amenities: unknown;
  cover_image_url: string | null;
  image_urls: unknown;
  is_available: boolean;
  availability: unknown;
  house_rules: string | null;
  view_count: number;
  created_at: Date;
  updated_at: Date;
  status: string;
}

function parseJsonArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.filter((x) => typeof x === "string");
  if (typeof val === "string") {
    try {
      const arr = JSON.parse(val);
      return Array.isArray(arr) ? arr.filter((x: unknown) => typeof x === "string") : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function rowToListing(row: ListingRow): Listing {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    address: row.address,
    city: row.city,
    district: row.district,
    latitude: parseFloat(row.latitude),
    longitude: parseFloat(row.longitude),
    propertyType: row.property_type,
    roomType: row.room_type,
    maxGuests: row.max_guests,
    bedroomCount: row.bedroom_count,
    bedCount: row.bed_count,
    bathroomCount: parseFloat(row.bathroom_count) || 1,
    amenities: parseJsonArray(row.amenities),
    coverImageUrl: row.cover_image_url,
    imageUrls: parseJsonArray(row.image_urls),
    isAvailable: row.is_available,
    availability: parseJsonArray(row.availability),
    houseRules: row.house_rules,
    viewCount: row.view_count,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    status: row.status,
  };
}
