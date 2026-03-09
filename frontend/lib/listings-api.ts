import { apiGet, apiPost, apiPut, apiDelete } from "./api";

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
  availability: string[];
  houseRules: string | null;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  status: string;
}

export interface ListingsResponse {
  items: Listing[];
  meta: { page: number; limit: number; total: number };
}

export interface CreateListingParams {
  title: string;
  description?: string;
  address: string;
  city: string;
  district?: string;
  latitude: number;
  longitude: number;
  propertyType?: string;
  roomType?: string;
  maxGuests?: number;
  bedroomCount?: number;
  bedCount?: number;
  bathroomCount?: number;
  amenities?: string[];
  coverImageUrl?: string;
  imageUrls?: string[];
  houseRules?: string;
}

export interface ListingsQuery {
  page?: number;
  limit?: number;
  city?: string;
  sort?: string;
  guests?: number;
  propertyType?: string;
  roomType?: string;
  checkin?: string;
  checkout?: string;
  minBedrooms?: number;
  swLat?: number;
  swLng?: number;
  neLat?: number;
  neLng?: number;
}

export async function getListings(params?: ListingsQuery): Promise<ListingsResponse> {
  const q = new URLSearchParams();
  if (params?.page) q.set("page", String(params.page));
  if (params?.limit) q.set("limit", String(params.limit));
  if (params?.city) q.set("city", params.city);
  if (params?.sort) q.set("sort", params.sort);
  if (params?.guests) q.set("guests", String(params.guests));
  if (params?.propertyType) q.set("propertyType", params.propertyType);
  if (params?.roomType) q.set("roomType", params.roomType);
  if (params?.checkin) q.set("checkin", params.checkin);
  if (params?.checkout) q.set("checkout", params.checkout);
  if (params?.minBedrooms) q.set("minBedrooms", String(params.minBedrooms));
  if (params?.swLat != null) q.set("swLat", String(params.swLat));
  if (params?.swLng != null) q.set("swLng", String(params.swLng));
  if (params?.neLat != null) q.set("neLat", String(params.neLat));
  if (params?.neLng != null) q.set("neLng", String(params.neLng));
  const suffix = q.toString() ? `?${q.toString()}` : "";
  return apiGet(`/listings${suffix}`);
}

export async function getListing(id: number): Promise<Listing> {
  return apiGet(`/listings/${id}`);
}

export async function createListing(token: string, data: CreateListingParams): Promise<Listing> {
  return apiPost("/listings", data, token);
}

export async function updateListing(
  token: string,
  id: number,
  data: Partial<CreateListingParams> & { isAvailable?: boolean }
): Promise<Listing> {
  return apiPut(`/listings/${id}`, data, token);
}

export async function deleteListing(token: string, id: number): Promise<{ success: boolean }> {
  return apiDelete(`/listings/${id}`, token);
}

export async function getListingCalendar(id: number): Promise<{ availability: string[] }> {
  return apiGet(`/listings/${id}/calendar`);
}

export async function updateListingCalendar(
  token: string,
  id: number,
  availability: string[]
): Promise<{ availability: string[] }> {
  return apiPut(`/listings/${id}/calendar`, { availability }, token);
}

export async function getMyListings(token: string): Promise<{ items: Listing[] }> {
  return apiGet("/me/listings", token);
}
