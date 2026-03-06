import type { FastifyInstance } from "fastify";

export async function registerRoutes(app: FastifyInstance) {
  // 后续注册：auth, listings, swap-requests, messages, events, reviews
  app.get("/api/v1", async () => ({
    message: "趣换居 API",
    version: "1.0.0",
  }));
}
