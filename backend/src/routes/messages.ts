import type { FastifyInstance } from "fastify";
import { query } from "../db/index.js";
import { rowToMessage, type MessageRow } from "../types/message.js";

export async function messagesRoutes(app: FastifyInstance) {
  // 会话列表：与我有过私信的用户及最后一条、未读数
  app.get("/conversations", { onRequest: [app.authenticate] }, async (req, reply) => {
    const userId = (req.user as { userId: number }).userId;
    const result = await query(
      `WITH peers AS (
          SELECT DISTINCT CASE WHEN sender_id = $1 THEN receiver_id ELSE sender_id END AS peer_id
          FROM messages WHERE sender_id = $1 OR receiver_id = $1
        ),
        last_msgs AS (
          SELECT DISTINCT ON (CASE WHEN sender_id = $1 THEN receiver_id ELSE sender_id END)
            CASE WHEN sender_id = $1 THEN receiver_id ELSE sender_id END AS peer_id,
            content AS last_content,
            created_at AS last_at
          FROM messages
          WHERE sender_id = $1 OR receiver_id = $1
          ORDER BY CASE WHEN sender_id = $1 THEN receiver_id ELSE sender_id END, created_at DESC
        ),
        unread_by_sender AS (
          SELECT sender_id AS peer_id, COUNT(*)::int AS cnt
          FROM messages WHERE receiver_id = $1 AND is_read = FALSE
          GROUP BY sender_id
        )
        SELECT p.peer_id, uu.display_name, lm.last_content, lm.last_at, COALESCE(u.cnt, 0) AS unread
        FROM peers p
        LEFT JOIN last_msgs lm ON lm.peer_id = p.peer_id
        LEFT JOIN unread_by_sender u ON u.peer_id = p.peer_id
        LEFT JOIN users uu ON uu.id = p.peer_id
        ORDER BY lm.last_at DESC NULLS LAST`,
      [userId]
    );
    interface ConvRow {
      peer_id: number;
      display_name: string | null;
      last_content: string;
      last_at: Date | null;
      unread: number;
    }
    const items = result.rows.map((r) => {
      const row = r as ConvRow;
      return {
        peerId: row.peer_id,
        peerDisplayName: row.display_name ?? `用户${row.peer_id}`,
        lastContent: row.last_content,
        lastAt: row.last_at ? row.last_at.toISOString() : null,
        unread: Number(row.unread) || 0,
      };
    });
    return { items };
  });

  // 与某用户的聊天记录
  app.get<{ Params: { peerId: string }; Querystring: { before?: string; limit?: string } }>(
    "/conversations/:peerId/messages",
    { onRequest: [app.authenticate] },
    async (req, reply) => {
      const userId = (req.user as { userId: number }).userId;
      const peerId = parseInt(req.params.peerId, 10);
      if (isNaN(peerId) || peerId === userId) {
        return reply.code(400).send({ error: "无效的对方用户" });
      }
      const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || "30", 10)));
      const before = req.query.before;

      let sql = `SELECT * FROM messages
        WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)`;
      const params: unknown[] = [userId, peerId];

      if (before) {
        sql += ` AND created_at < $3`;
        params.push(before);
      }
      sql += ` ORDER BY created_at DESC LIMIT $${params.length + 1}`;
      params.push(limit + 1);

      const result = await query(sql, params);
      const rows = result.rows as MessageRow[];
      const hasMore = rows.length > limit;
      const messages = (hasMore ? rows.slice(0, limit) : rows).map(rowToMessage).reverse();

      // 标记为已读
      await query(
        "UPDATE messages SET is_read = TRUE, read_at = CURRENT_TIMESTAMP WHERE receiver_id = $1 AND sender_id = $2",
        [userId, peerId]
      );

      return { items: messages, hasMore };
    }
  );

  // 发送消息
  app.post<{
    Params: { peerId: string };
    Body: { content: string; swapRequestId?: number; listingId?: number };
  }>("/conversations/:peerId/messages", { onRequest: [app.authenticate] }, async (req, reply) => {
    const userId = (req.user as { userId: number }).userId;
    const peerId = parseInt(req.params.peerId, 10);
    if (isNaN(peerId) || peerId === userId) {
      return reply.code(400).send({ error: "无效的对方用户" });
    }
    const content = (req.body?.content || "").trim();
    if (!content) return reply.code(400).send({ error: "消息内容不能为空" });
    if (content.length > 2000) return reply.code(400).send({ error: "消息过长" });

    const swapRequestId = req.body.swapRequestId || null;
    const listingId = req.body.listingId || null;

    const insert = await query(
      `INSERT INTO messages (sender_id, receiver_id, content, swap_request_id, listing_id)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [userId, peerId, content, swapRequestId, listingId]
    );
    return rowToMessage(insert.rows[0] as MessageRow);
  });

  // 未读总数（用于红点）
  app.get("/messages/unread-count", { onRequest: [app.authenticate] }, async (req, reply) => {
    const userId = (req.user as { userId: number }).userId;
    const r = await query(
      "SELECT COUNT(*)::int AS cnt FROM messages WHERE receiver_id = $1 AND is_read = FALSE",
      [userId]
    );
    const cnt = (r.rows[0] as { cnt: number })?.cnt ?? 0;
    return { count: cnt };
  });
}
