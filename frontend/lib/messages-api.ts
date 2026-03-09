import { apiGet, apiPost } from "./api";

export interface Message {
  id: number;
  senderId: number;
  receiverId: number;
  swapRequestId: number | null;
  listingId: number | null;
  messageType: string;
  content: string;
  mediaUrl: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface Conversation {
  peerId: number;
  peerDisplayName: string;
  lastContent: string;
  lastAt: string | null;
  unread: number;
}

export async function getConversations(token: string): Promise<{ items: Conversation[] }> {
  return apiGet("/conversations", token);
}

export async function getMessages(
  token: string,
  peerId: number,
  opts?: { before?: string; limit?: number }
): Promise<{ items: Message[]; hasMore: boolean }> {
  const q = new URLSearchParams();
  if (opts?.before) q.set("before", opts.before);
  if (opts?.limit) q.set("limit", String(opts.limit));
  const suffix = q.toString() ? `?${q.toString()}` : "";
  return apiGet(`/conversations/${peerId}/messages${suffix}`, token);
}

export async function sendMessage(
  token: string,
  peerId: number,
  data: { content: string; swapRequestId?: number; listingId?: number }
): Promise<Message> {
  return apiPost(`/conversations/${peerId}/messages`, data, token);
}

export async function getUnreadCount(token: string): Promise<{ count: number }> {
  return apiGet("/messages/unread-count", token);
}
