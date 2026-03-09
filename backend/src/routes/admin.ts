import type { FastifyInstance, FastifyRequest } from "fastify";
import { query } from "../db/index.js";
import { rowToListing, type ListingRow } from "../types/listing.js";
import { rowToSwapRequest, type SwapRequestRow } from "../types/swap-request.js";

async function requireAdmin(
  app: FastifyInstance,
  request: FastifyRequest,
  reply: { code: (n: number) => { send: (x: unknown) => void } }
) {
  const userId = (request.user as { userId?: number })?.userId;
  if (!userId) {
    reply.code(401).send({ error: "请先登录" });
    return false;
  }
  const r = await query("SELECT is_admin FROM users WHERE id = $1", [userId]);
  if (r.rows.length === 0 || !(r.rows[0] as { is_admin: boolean }).is_admin) {
    reply.code(403).send({ error: "需要管理员权限" });
    return false;
  }
  return true;
}

export async function adminRoutes(app: FastifyInstance) {
  app.get("/admin/users", { onRequest: [app.authenticate] }, async (req, reply) => {
    if (!(await requireAdmin(app, req, reply))) return;
    const result = await query(
      "SELECT id, phone, display_name, trust_score, is_active, is_admin, created_at FROM users ORDER BY created_at DESC LIMIT 100"
    );
    return { items: result.rows };
  });

  app.put<{ Params: { id: string }; Body: { isActive?: boolean } }>(
    "/admin/users/:id",
    { onRequest: [app.authenticate] },
    async (req, reply) => {
      if (!(await requireAdmin(app, req, reply))) return;
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) return reply.code(400).send({ error: "无效 ID" });
      const isActive = req.body.isActive;
      if (typeof isActive !== "boolean") return reply.code(400).send({ error: "isActive 必填" });
      await query("UPDATE users SET is_active = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2", [
        isActive,
        id,
      ]);
      return { success: true };
    }
  );

  app.get("/admin/listings", { onRequest: [app.authenticate] }, async (req, reply) => {
    if (!(await requireAdmin(app, req, reply))) return;
    const result = await query("SELECT * FROM listings ORDER BY created_at DESC LIMIT 100");
    return { items: result.rows.map((r) => rowToListing(r as ListingRow)) };
  });

  app.put<{ Params: { id: string }; Body: { status?: string } }>(
    "/admin/listings/:id",
    { onRequest: [app.authenticate] },
    async (req, reply) => {
      if (!(await requireAdmin(app, req, reply))) return;
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) return reply.code(400).send({ error: "无效 ID" });
      const status = req.body.status;
      if (!["active", "inactive"].includes(status || ""))
        return reply.code(400).send({ error: "status 须为 active 或 inactive" });
      await query(
        "UPDATE listings SET status = $1, is_available = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3",
        [status, status === "active", id]
      );
      return { success: true };
    }
  );

  app.get("/admin/swap-requests", { onRequest: [app.authenticate] }, async (req, reply) => {
    if (!(await requireAdmin(app, req, reply))) return;
    const result = await query("SELECT * FROM swap_requests ORDER BY created_at DESC LIMIT 100");
    return { items: result.rows.map((r) => rowToSwapRequest(r as SwapRequestRow)) };
  });
}
