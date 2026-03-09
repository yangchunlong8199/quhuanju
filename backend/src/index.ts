import Fastify from "fastify";
import cors from "@fastify/cors";
import { config } from "./config.js";

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });

// Health check
app.get("/health", async () => ({ status: "ok" }));

// API v1 - 路由模块占位
app.register(
  async (v1) => {
    v1.get("/", async () => ({
      message: "趣换居 API",
      version: "1.0.0",
      docs: "/api/v1/openapi",
    }));

    // 后续注册: auth, listings, swap-requests, messages, events, reviews
    // v1.register(authRoutes, { prefix: "/auth" });
    // v1.register(listingRoutes, { prefix: "/listings" });
  },
  { prefix: "/api/v1" }
);

await app.listen({ port: config.port, host: "0.0.0.0" });
