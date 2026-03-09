import { apiGet, apiPut } from "./api";

export async function getAdminUsers(token: string): Promise<{ items: unknown[] }> {
  return apiGet("/admin/users", token);
}

export async function setUserActive(
  token: string,
  userId: number,
  isActive: boolean
): Promise<{ success: boolean }> {
  return apiPut(`/admin/users/${userId}`, { isActive }, token);
}

export async function getAdminListings(token: string): Promise<{ items: unknown[] }> {
  return apiGet("/admin/listings", token);
}

export async function setListingStatus(
  token: string,
  listingId: number,
  status: "active" | "inactive"
): Promise<{ success: boolean }> {
  return apiPut(`/admin/listings/${listingId}`, { status }, token);
}

export async function getAdminSwapRequests(token: string): Promise<{ items: unknown[] }> {
  return apiGet("/admin/swap-requests", token);
}
