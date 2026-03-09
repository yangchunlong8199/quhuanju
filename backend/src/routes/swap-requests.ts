import type { FastifyInstance } from "fastify";
import { query } from "../db/index.js";
import { rowToSwapRequest, type SwapRequestRow } from "../types/swap-request.js";

interface CreateSwapRequestBody {
  toListingId: number;
  fromListingId: number;
  checkinDate: string;
  checkoutDate: string;
  requestMessage?: string;
}

interface UpdateSwapRequestBody {
  action: "accept" | "reject" | "cancel" | "confirm" | "complete";
  responseMessage?: string;
  rejectionReason?: string;
}

export async function swapRequestsRoutes(app: FastifyInstance) {
  app.post<{ Body: CreateSwapRequestBody }>(
    "/swap-requests",
    { onRequest: [app.authenticate] },
    async (req, reply) => {
      const userId = (req.user as { userId: number }).userId;
      const b = req.body;

      if (!b.toListingId || !b.fromListingId) {
        return reply.code(400).send({ error: "目标房源和您的房源必填" });
      }
      if (!b.checkinDate || !b.checkoutDate) {
        return reply.code(400).send({ error: "入住/退房日期必填" });
      }
      const checkin = b.checkinDate;
      const checkout = b.checkoutDate;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(checkin) || !/^\d{4}-\d{2}-\d{2}$/.test(checkout)) {
        return reply.code(400).send({ error: "日期格式无效" });
      }
      if (new Date(checkout) <= new Date(checkin)) {
        return reply.code(400).send({ error: "退房日期须晚于入住日期" });
      }

      const toListing = await query(
        "SELECT user_id FROM listings WHERE id = $1 AND status = 'active'",
        [b.toListingId]
      );
      if (toListing.rows.length === 0) {
        return reply.code(404).send({ error: "目标房源不存在" });
      }
      const toUserId = (toListing.rows[0] as { user_id: number }).user_id;
      if (toUserId === userId) {
        return reply.code(400).send({ error: "不能对自己的房源发起换房" });
      }

      const fromListing = await query(
        "SELECT user_id FROM listings WHERE id = $1 AND status = 'active'",
        [b.fromListingId]
      );
      if (fromListing.rows.length === 0) {
        return reply.code(404).send({ error: "您的房源不存在或已下线" });
      }
      if ((fromListing.rows[0] as { user_id: number }).user_id !== userId) {
        return reply.code(403).send({ error: "您只能使用自己的房源发起换房" });
      }

      const insert = await query(
        `INSERT INTO swap_requests (
          from_user_id, to_user_id, from_listing_id, to_listing_id,
          checkin_date, checkout_date, request_message
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
          userId,
          toUserId,
          b.fromListingId,
          b.toListingId,
          checkin,
          checkout,
          b.requestMessage?.trim() || null,
        ]
      );
      return rowToSwapRequest(insert.rows[0] as SwapRequestRow);
    }
  );

  app.get("/swap-requests", { onRequest: [app.authenticate] }, async (req, reply) => {
    const userId = (req.user as { userId: number }).userId;
    const tab = (req.query as { tab?: string }).tab;

    let sql = `
        SELECT sr.* FROM swap_requests sr
        WHERE sr.from_user_id = $1 OR sr.to_user_id = $1
        ORDER BY sr.created_at DESC
      `;
    const params: number[] = [userId];

    if (tab === "sent") {
      sql = `
          SELECT sr.* FROM swap_requests sr
          WHERE sr.from_user_id = $1
          ORDER BY sr.created_at DESC
        `;
    } else if (tab === "received") {
      sql = `
          SELECT sr.* FROM swap_requests sr
          WHERE sr.to_user_id = $1
          ORDER BY sr.created_at DESC
        `;
    }

    const result = await query(sql, params);
    return {
      items: result.rows.map((r) => rowToSwapRequest(r as SwapRequestRow)),
    };
  });

  app.get<{ Params: { id: string } }>(
    "/swap-requests/:id",
    { onRequest: [app.authenticate] },
    async (req, reply) => {
      const userId = (req.user as { userId: number }).userId;
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) return reply.code(400).send({ error: "无效的请求 ID" });

      const result = await query("SELECT * FROM swap_requests WHERE id = $1", [id]);
      if (result.rows.length === 0) {
        return reply.code(404).send({ error: "换房请求不存在" });
      }
      const row = result.rows[0] as SwapRequestRow;
      if (row.from_user_id !== userId && row.to_user_id !== userId) {
        return reply.code(403).send({ error: "无权查看此请求" });
      }
      return rowToSwapRequest(row);
    }
  );

  app.put<{ Params: { id: string }; Body: UpdateSwapRequestBody }>(
    "/swap-requests/:id",
    { onRequest: [app.authenticate] },
    async (req, reply) => {
      const userId = (req.user as { userId: number }).userId;
      const id = parseInt(req.params.id, 10);
      const { action } = req.body;

      if (isNaN(id)) return reply.code(400).send({ error: "无效的请求 ID" });
      if (!["accept", "reject", "cancel", "confirm", "complete"].includes(action)) {
        return reply.code(400).send({ error: "无效的 action" });
      }

      const result = await query("SELECT * FROM swap_requests WHERE id = $1", [id]);
      if (result.rows.length === 0) {
        return reply.code(404).send({ error: "换房请求不存在" });
      }
      const row = result.rows[0] as SwapRequestRow;

      if (action === "cancel") {
        if (row.from_user_id !== userId) {
          return reply.code(403).send({ error: "只有申请人可取消" });
        }
        if (row.status !== "pending") {
          return reply.code(400).send({ error: "只有待处理的请求可取消" });
        }
        await query(
          "UPDATE swap_requests SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = $1",
          [id]
        );
      } else if (action === "reject") {
        if (row.to_user_id !== userId) {
          return reply.code(403).send({ error: "只有房主可拒绝" });
        }
        if (row.status !== "pending") {
          return reply.code(400).send({ error: "只有待处理的请求可拒绝" });
        }
        await query(
          "UPDATE swap_requests SET status = 'rejected', rejection_reason = $2, response_message = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $1",
          [id, req.body.rejectionReason || null, req.body.responseMessage || null]
        );
      } else if (action === "accept") {
        if (row.to_user_id !== userId) {
          return reply.code(403).send({ error: "只有房主可接受" });
        }
        if (row.status !== "pending") {
          return reply.code(400).send({ error: "只有待处理的请求可接受" });
        }
        const agreementText = `换房协议：${row.from_user_id} 与 ${row.to_user_id} 于 ${row.checkin_date} 至 ${row.checkout_date} 互换入住。双方确认后生效。`;
        await query(
          `UPDATE swap_requests SET status = 'accepted', response_message = $2,
           agreement_text = $3, agreed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
           WHERE id = $1`,
          [id, req.body.responseMessage || null, agreementText]
        );
      } else if (action === "confirm") {
        if (row.from_user_id !== userId && row.to_user_id !== userId) {
          return reply.code(403).send({ error: "无权操作" });
        }
        if (row.status !== "accepted") {
          return reply.code(400).send({ error: "只有已接受的请求可确认" });
        }
        await query(
          "UPDATE swap_requests SET status = 'confirmed', updated_at = CURRENT_TIMESTAMP WHERE id = $1",
          [id]
        );
      } else if (action === "complete") {
        if (row.from_user_id !== userId && row.to_user_id !== userId) {
          return reply.code(403).send({ error: "无权操作" });
        }
        if (row.status !== "confirmed") {
          return reply.code(400).send({ error: "只有已确认的换房可标记完成" });
        }
        await query(
          "UPDATE swap_requests SET status = 'completed', updated_at = CURRENT_TIMESTAMP WHERE id = $1",
          [id]
        );
        await query(
          "UPDATE users SET successful_swaps = successful_swaps + 1 WHERE id IN ($1, $2)",
          [row.from_user_id, row.to_user_id]
        );
      }

      const updated = await query("SELECT * FROM swap_requests WHERE id = $1", [id]);
      return rowToSwapRequest(updated.rows[0] as SwapRequestRow);
    }
  );
}
