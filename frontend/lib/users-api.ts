import { apiGet } from "./api";

export interface UserProfile {
  id: number;
  displayName: string;
  bio: string | null;
  interestTags: string[];
  trustScore: number;
  reviewCount: number;
  successfulSwaps: number;
  isPhoneVerified: boolean;
}

export async function getUser(id: number): Promise<UserProfile> {
  return apiGet(`/users/${id}`);
}

export async function getUserListings(
  id: number
): Promise<{ items: import("./listings-api").Listing[] }> {
  return apiGet(`/users/${id}/listings`);
}
