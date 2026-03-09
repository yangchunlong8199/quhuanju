export interface SwapRequest {
  id: number;
  fromUserId: number;
  toUserId: number;
  fromListingId: number;
  toListingId: number;
  checkinDate: string;
  checkoutDate: string;
  status: string;
  rejectionReason: string | null;
  requestMessage: string | null;
  responseMessage: string | null;
  agreementText: string | null;
  agreedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SwapRequestRow {
  id: number;
  from_user_id: number;
  to_user_id: number;
  from_listing_id: number;
  to_listing_id: number;
  checkin_date: string;
  checkout_date: string;
  status: string;
  rejection_reason: string | null;
  request_message: string | null;
  response_message: string | null;
  agreement_text: string | null;
  agreed_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export function rowToSwapRequest(row: SwapRequestRow): SwapRequest {
  return {
    id: row.id,
    fromUserId: row.from_user_id,
    toUserId: row.to_user_id,
    fromListingId: row.from_listing_id,
    toListingId: row.to_listing_id,
    checkinDate: row.checkin_date,
    checkoutDate: row.checkout_date,
    status: row.status,
    rejectionReason: row.rejection_reason,
    requestMessage: row.request_message,
    responseMessage: row.response_message,
    agreementText: row.agreement_text,
    agreedAt: row.agreed_at ? row.agreed_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}
