import type { FastifyInstance } from "fastify";
import { query } from "../db/index.js";
import { rowToEvent, type EventRow } from "../types/event.js";

export async function eventsRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { city?: string; type?: string; page?: string; limit?: string } }>(
    "/events",
    async (req, reply) => {
      const city = req.query.city?.trim();
      const eventType = req.query.type?.trim();
      const page = Math.max(1, parseInt(req.query.page || "1", 10));
      const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || "20", 10)));
      const offset = (page - 1) * limit;

      let sql = "SELECT * FROM events WHERE is_active = true";
      const params: unknown[] = [];
      let i = 1;
      if (city) {
        sql += ` AND city = $${i++}`;
        params.push(city);
      }
      if (eventType) {
        sql += ` AND event_type = $${i++}`;
        params.push(eventType);
      }
      sql += ` ORDER BY start_date ASC, created_at DESC`;

      const countResult = await query(
        sql
          .replace(/SELECT \*.*FROM/, "SELECT COUNT(*)::int AS cnt FROM")
          .replace(/ORDER BY.*$/, ""),
        params
      );
      const total = (countResult.rows[0] as { cnt: number })?.cnt ?? 0;

      sql += ` LIMIT $${i} OFFSET $${i + 1}`;
      params.push(limit, offset);

      const result = await query(sql, params);
      return {
        items: result.rows.map((r) => rowToEvent(r as EventRow)),
        meta: { page, limit, total },
      };
    }
  );

  app.get<{ Params: { id: string } }>("/events/:id", async (req, reply) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return reply.code(400).send({ error: "无效的活动 ID" });
    const result = await query("SELECT * FROM events WHERE id = $1 AND is_active = true", [id]);
    if (result.rows.length === 0) return reply.code(404).send({ error: "活动不存在" });
    await query("UPDATE events SET view_count = view_count + 1 WHERE id = $1", [id]);
    return rowToEvent(result.rows[0] as EventRow);
  });

  app.get<{ Params: { id: string } }>("/events/:id/listings", async (req, reply) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return reply.code(400).send({ error: "无效的活动 ID" });
    const event = await query("SELECT city FROM events WHERE id = $1 AND is_active = true", [id]);
    if (event.rows.length === 0) return reply.code(404).send({ error: "活动不存在" });
    const city = (event.rows[0] as { city: string | null }).city;
    if (!city) return { items: [] };
    const { rowToListing } = await import("../types/listing.js");
    const result = await query(
      `SELECT * FROM listings WHERE status = 'active' AND is_available = true AND city = $1 ORDER BY created_at DESC LIMIT 20`,
      [city]
    );
    return {
      items: result.rows.map((r) => rowToListing(r as import("../types/listing.js").ListingRow)),
    };
  });
}
