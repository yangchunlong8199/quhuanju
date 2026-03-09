import { apiGet, apiPost, apiPut } from "./api";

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

export async function createSwapRequest(
  token: string,
  data: {
    toListingId: number;
    fromListingId: number;
    checkinDate: string;
    checkoutDate: string;
    requestMessage?: string;
  }
): Promise<SwapRequest> {
  return apiPost("/swap-requests", data, token);
}

export async function getSwapRequests(
  token: string,
  tab?: "sent" | "received"
): Promise<{ items: SwapRequest[] }> {
  const q = tab ? `?tab=${tab}` : "";
  return apiGet(`/swap-requests${q}`, token);
}

export async function getSwapRequest(token: string, id: number): Promise<SwapRequest> {
  return apiGet(`/swap-requests/${id}`, token);
}

export async function updateSwapRequest(
  token: string,
  id: number,
  data: {
    action: "accept" | "reject" | "cancel" | "confirm" | "complete";
    responseMessage?: string;
    rejectionReason?: string;
  }
): Promise<SwapRequest> {
  return apiPut(`/swap-requests/${id}`, data, token);
}
