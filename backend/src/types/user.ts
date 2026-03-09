export interface User {
  id: number;
  phone: string;
  displayName: string | null;
  isAdmin?: boolean;
  avatarUrl: string | null;
  bio: string | null;
  interestTags: string[];
  trustScore: number;
  isPhoneVerified: boolean;
  createdAt: string;
}

export interface UserRow {
  id: number;
  phone: string;
  is_admin?: boolean;
  password_hash: string | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  interest_tags: unknown;
  trust_score: string;
  is_phone_verified: boolean;
  created_at: Date;
}

export function rowToUser(row: UserRow): User {
  return {
    id: row.id,
    phone: row.phone,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    bio: row.bio,
    interestTags: Array.isArray(row.interest_tags)
      ? row.interest_tags
      : typeof row.interest_tags === "string"
        ? JSON.parse(row.interest_tags || "[]")
        : [],
    trustScore: parseFloat(row.trust_score) || 5,
    isPhoneVerified: row.is_phone_verified,
    isAdmin: row.is_admin ?? false,
    createdAt: row.created_at.toISOString(),
  };
}
