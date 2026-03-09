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

export interface MessageRow {
  id: number;
  sender_id: number;
  receiver_id: number;
  swap_request_id: number | null;
  listing_id: number | null;
  message_type: string;
  content: string;
  media_url: string | null;
  is_read: boolean;
  read_at: Date | null;
  created_at: Date;
}

export function rowToMessage(row: MessageRow): Message {
  return {
    id: row.id,
    senderId: row.sender_id,
    receiverId: row.receiver_id,
    swapRequestId: row.swap_request_id,
    listingId: row.listing_id,
    messageType: row.message_type,
    content: row.content,
    mediaUrl: row.media_url,
    isRead: row.is_read,
    readAt: row.read_at ? row.read_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
  };
}
