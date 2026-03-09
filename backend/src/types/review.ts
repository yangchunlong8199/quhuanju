export interface Review {
  id: number;
  reviewerId: number;
  reviewedUserId: number;
  swapRequestId: number;
  listingId: number | null;
  overallRating: number;
  content: string | null;
  createdAt: string;
}

export interface ReviewRow {
  id: number;
  reviewer_id: number;
  reviewed_user_id: number;
  swap_request_id: number;
  listing_id: number | null;
  overall_rating: string;
  content: string | null;
  created_at: Date;
}

export function rowToReview(row: ReviewRow): Review {
  return {
    id: row.id,
    reviewerId: row.reviewer_id,
    reviewedUserId: row.reviewed_user_id,
    swapRequestId: row.swap_request_id,
    listingId: row.listing_id,
    overallRating: parseFloat(row.overall_rating) || 0,
    content: row.content,
    createdAt: row.created_at.toISOString(),
  };
}
