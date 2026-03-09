import type { FastifyInstance } from "fastify";
import bcrypt from "bcryptjs";
import { query } from "../db/index.js";
import { config } from "../config.js";
import { rowToUser } from "../types/user.js";

interface RegisterBody {
  phone: string;
  code: string;
  displayName?: string;
  password?: string;
  interestTags?: string[];
}

interface LoginBody {
  phone: string;
  code: string;
}

interface UpdateMeBody {
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
  interestTags?: string[];
}

// 开发环境：固定验证码
function verifyCode(code: string): boolean {
  return code === config.smsDevCode;
}

// 手机号格式简化校验
function isValidPhone(phone: string): boolean {
  return /^1\d{10}$/.test(phone);
}

export async function authRoutes(app: FastifyInstance) {
  // 发送验证码（开发环境直接返回成功）
  app.post<{ Body: { phone: string } }>("/auth/send-code", async (req, reply) => {
    const { phone } = req.body;
    if (!phone || !isValidPhone(phone)) {
      return reply.code(400).send({ error: "手机号格式无效" });
    }
    // 开发环境：不真实发送，固定验证码在 .env 的 SMS_DEV_CODE
    return { success: true, message: "验证码已发送（开发环境）" };
  });

  // 注册
  app.post<{ Body: RegisterBody }>("/auth/register", async (req, reply) => {
    const { phone, code, displayName, password, interestTags } = req.body;
    if (!phone || !code) {
      return reply.code(400).send({ error: "手机号和验证码必填" });
    }
    if (!isValidPhone(phone)) {
      return reply.code(400).send({ error: "手机号格式无效" });
    }
    if (!verifyCode(code)) {
      return reply.code(400).send({ error: "验证码错误" });
    }

    const existing = await query("SELECT id FROM users WHERE phone = $1", [phone]);
    if (existing.rows.length > 0) {
      return reply.code(409).send({ error: "手机号已注册" });
    }

    const passwordHash = password ? await bcrypt.hash(password, 10) : null;
    const tags = Array.isArray(interestTags) ? JSON.stringify(interestTags) : "[]";

    const insert = await query(
      `INSERT INTO users (phone, password_hash, display_name, interest_tags, is_phone_verified)
       VALUES ($1, $2, $3, $4, true)
       RETURNING *`,
      [phone, passwordHash, displayName || null, tags]
    );
    const row = insert.rows[0] as import("../types/user.js").UserRow;
    const user = rowToUser(row);

    const accessToken = app.jwt.sign({ userId: user.id, phone: user.phone }, { expiresIn: "15m" });
    const refreshToken = app.jwt.sign(
      { userId: user.id, phone: user.phone, type: "refresh" },
      { expiresIn: "7d" }
    );

    return { accessToken, refreshToken, user };
  });

  // 登录（验证码）
  app.post<{ Body: LoginBody }>("/auth/login", async (req, reply) => {
    const { phone, code } = req.body;
    if (!phone || !code) {
      return reply.code(400).send({ error: "手机号和验证码必填" });
    }
    if (!verifyCode(code)) {
      return reply.code(400).send({ error: "验证码错误" });
    }

    const result = await query("SELECT * FROM users WHERE phone = $1 AND is_active = true", [
      phone,
    ]);
    if (result.rows.length === 0) {
      return reply.code(401).send({ error: "手机号未注册" });
    }
    const row = result.rows[0] as import("../types/user.js").UserRow;
    const user = rowToUser(row);

    const accessToken = app.jwt.sign({ userId: user.id, phone: user.phone }, { expiresIn: "15m" });
    const refreshToken = app.jwt.sign(
      { userId: user.id, phone: user.phone, type: "refresh" },
      { expiresIn: "7d" }
    );

    return { accessToken, refreshToken, user };
  });

  // 刷新 Token
  app.post<{ Body: { refreshToken: string } }>("/auth/refresh", async (req, reply) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return reply.code(400).send({ error: "refreshToken 必填" });
    }
    try {
      const decoded = app.jwt.verify(refreshToken) as {
        userId: number;
        phone: string;
        type?: string;
      };
      if (decoded.type !== "refresh") {
        return reply.code(401).send({ error: "无效的 refreshToken" });
      }
      const accessToken = app.jwt.sign(
        { userId: decoded.userId, phone: decoded.phone },
        { expiresIn: "15m" }
      );
      const newRefreshToken = app.jwt.sign(
        { userId: decoded.userId, phone: decoded.phone, type: "refresh" },
        { expiresIn: "7d" }
      );
      return { accessToken, refreshToken: newRefreshToken };
    } catch {
      return reply.code(401).send({ error: "refreshToken 无效或已过期" });
    }
  });

  // 登出（客户端清除 token 即可，可选实现服务端黑名单）
  app.post("/auth/logout", async () => ({ success: true }));

  // 获取用户公开信息
  app.get<{ Params: { id: string } }>("/users/:id", async (req, reply) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return reply.code(400).send({ error: "无效的用户 ID" });
    const result = await query(
      "SELECT id, display_name, bio, interest_tags, trust_score, review_count, successful_swaps, is_phone_verified FROM users WHERE id = $1 AND is_active = true",
      [id]
    );
    if (result.rows.length === 0) return reply.code(404).send({ error: "用户不存在" });
    const r = result.rows[0] as {
      id: number;
      display_name: string | null;
      bio: string | null;
      interest_tags: unknown;
      trust_score: string;
      review_count: number;
      successful_swaps: number;
      is_phone_verified: boolean;
    };
    let tags: string[] = [];
    if (Array.isArray(r.interest_tags)) tags = r.interest_tags;
    else if (typeof r.interest_tags === "string") {
      try {
        const arr = JSON.parse(r.interest_tags);
        tags = Array.isArray(arr) ? arr : [];
      } catch {}
    }
    return {
      id: r.id,
      displayName: r.display_name ?? `用户${r.id}`,
      bio: r.bio,
      interestTags: tags,
      trustScore: parseFloat(r.trust_score) || 5,
      reviewCount: r.review_count ?? 0,
      successfulSwaps: r.successful_swaps ?? 0,
      isPhoneVerified: r.is_phone_verified,
    };
  });

  app.get<{ Params: { id: string } }>("/users/:id/listings", async (req, reply) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return reply.code(400).send({ error: "无效的用户 ID" });
    const { rowToListing } = await import("../types/listing.js");
    const result = await query(
      "SELECT * FROM listings WHERE user_id = $1 AND status = 'active' ORDER BY updated_at DESC",
      [id]
    );
    return {
      items: result.rows.map((row) =>
        rowToListing(row as import("../types/listing.js").ListingRow)
      ),
    };
  });

  // 获取当前用户（需登录）
  app.get("/me", { onRequest: [app.authenticate] }, async (req, reply) => {
    const userId = (req.user as { userId: number }).userId;
    const result = await query("SELECT * FROM users WHERE id = $1", [userId]);
    if (result.rows.length === 0) {
      return reply.code(404).send({ error: "用户不存在" });
    }
    const row = result.rows[0] as import("../types/user.js").UserRow;
    return rowToUser(row);
  });

  // 更新当前用户（需登录）
  app.put<{ Body: UpdateMeBody }>("/me", { onRequest: [app.authenticate] }, async (req, reply) => {
    const userId = (req.user as { userId: number }).userId;
    const { displayName, avatarUrl, bio, interestTags } = req.body;

    const updates: string[] = [];
    const values: unknown[] = [];
    let i = 1;
    if (displayName !== undefined) {
      updates.push(`display_name = $${i++}`);
      values.push(displayName);
    }
    if (avatarUrl !== undefined) {
      updates.push(`avatar_url = $${i++}`);
      values.push(avatarUrl);
    }
    if (bio !== undefined) {
      updates.push(`bio = $${i++}`);
      values.push(bio);
    }
    if (interestTags !== undefined) {
      updates.push(`interest_tags = $${i++}`);
      values.push(JSON.stringify(interestTags));
    }
    if (updates.length === 0) {
      const result = await query("SELECT * FROM users WHERE id = $1", [userId]);
      if (result.rows.length === 0) return reply.code(404).send({ error: "用户不存在" });
      return rowToUser(result.rows[0] as import("../types/user.js").UserRow);
    }
    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(userId);
    const result = await query(
      `UPDATE users SET ${updates.join(", ")} WHERE id = $${i} RETURNING *`,
      values
    );
    if (result.rows.length === 0) return reply.code(404).send({ error: "用户不存在" });
    return rowToUser(result.rows[0] as import("../types/user.js").UserRow);
  });
}
