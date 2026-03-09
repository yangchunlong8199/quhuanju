import { apiGet, apiPost } from "./api";

export interface Review {
  id: number;
  reviewerId: number;
  reviewedUserId: number;
  swapRequestId: number;
  overallRating: number;
  content: string | null;
  createdAt: string;
}

export async function createReview(
  token: string,
  data: { swapRequestId: number; reviewedUserId: number; overallRating: number; content?: string }
): Promise<Review> {
  return apiPost("/reviews", data, token);
}

export async function getUserReviews(
  userId: number,
  opts?: { page?: number; limit?: number }
): Promise<{ items: Review[]; meta: { page: number; limit: number; total: number } }> {
  const q = new URLSearchParams();
  if (opts?.page) q.set("page", String(opts.page));
  if (opts?.limit) q.set("limit", String(opts.limit));
  const suffix = q.toString() ? `?${q.toString()}` : "";
  return apiGet(`/users/${userId}/reviews${suffix}`);
}
