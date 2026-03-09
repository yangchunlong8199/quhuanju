import type { FastifyInstance } from "fastify";
import { query } from "../db/index.js";
import { rowToReview, type ReviewRow } from "../types/review.js";

export async function reviewsRoutes(app: FastifyInstance) {
  app.post<{
    Body: {
      swapRequestId: number;
      reviewedUserId: number;
      overallRating: number;
      content?: string;
    };
  }>("/reviews", { onRequest: [app.authenticate] }, async (req, reply) => {
    const userId = (req.user as { userId: number }).userId;
    const { swapRequestId, reviewedUserId, overallRating, content } = req.body;

    if (!swapRequestId || !reviewedUserId) {
      return reply.code(400).send({ error: "换房请求和对方用户必填" });
    }
    const rating = Math.max(1, Math.min(5, Math.round(overallRating)));
    if (rating < 1 || rating > 5) {
      return reply.code(400).send({ error: "评分须为 1-5" });
    }
    if (reviewedUserId === userId) {
      return reply.code(400).send({ error: "不能评价自己" });
    }

    const sr = await query(
      "SELECT from_user_id, to_user_id, status FROM swap_requests WHERE id = $1",
      [swapRequestId]
    );
    if (sr.rows.length === 0) return reply.code(404).send({ error: "换房请求不存在" });
    const row = sr.rows[0] as { from_user_id: number; to_user_id: number; status: string };
    if (row.status !== "completed") {
      return reply.code(400).send({ error: "只有已完成的换房才能评价" });
    }
    if (row.from_user_id !== userId && row.to_user_id !== userId) {
      return reply.code(403).send({ error: "只能评价参与该换房的对方" });
    }
    if (reviewedUserId !== row.from_user_id && reviewedUserId !== row.to_user_id) {
      return reply.code(400).send({ error: "被评价人必须是换房参与方" });
    }

    const existing = await query(
      "SELECT id FROM reviews WHERE swap_request_id = $1 AND reviewer_id = $2",
      [swapRequestId, userId]
    );
    if (existing.rows.length > 0) {
      return reply.code(409).send({ error: "您已评价过该换房" });
    }

    const listingId = await query("SELECT to_listing_id FROM swap_requests WHERE id = $1", [
      swapRequestId,
    ]).then((r) => (r.rows[0] as { to_listing_id: number })?.to_listing_id);

    const insert = await query(
      `INSERT INTO reviews (reviewer_id, reviewed_user_id, swap_request_id, listing_id, overall_rating, content)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [userId, reviewedUserId, swapRequestId, listingId, rating, content?.trim() || null]
    );

    const avgResult = await query(
      `SELECT COALESCE(AVG(overall_rating)::decimal(3,2), 5) AS avg_rating
         FROM reviews WHERE reviewed_user_id = $1`,
      [reviewedUserId]
    );
    const avg = parseFloat((avgResult.rows[0] as { avg_rating: string })?.avg_rating || "5");
    await query(
      "UPDATE users SET trust_score = $1, review_count = review_count + 1, updated_at = CURRENT_TIMESTAMP WHERE id = $2",
      [avg, reviewedUserId]
    );

    return rowToReview(insert.rows[0] as ReviewRow);
  });

  app.get<{ Params: { id: string }; Querystring: { page?: string; limit?: string } }>(
    "/users/:id/reviews",
    async (req, reply) => {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) return reply.code(400).send({ error: "无效的用户 ID" });
      const page = Math.max(1, parseInt(req.query.page || "1", 10));
      const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || "20", 10)));
      const offset = (page - 1) * limit;

      const count = await query(
        "SELECT COUNT(*)::int AS cnt FROM reviews WHERE reviewed_user_id = $1",
        [id]
      );
      const total = (count.rows[0] as { cnt: number })?.cnt ?? 0;

      const result = await query(
        `SELECT r.* FROM reviews r WHERE r.reviewed_user_id = $1 ORDER BY r.created_at DESC LIMIT $2 OFFSET $3`,
        [id, limit, offset]
      );

      return {
        items: result.rows.map((r) => rowToReview(r as ReviewRow)),
        meta: { page, limit, total },
      };
    }
  );
}
