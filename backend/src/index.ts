import Fastify, { type FastifyRequest, type FastifyReply } from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import { config } from "./config.js";
import { authRoutes } from "./routes/auth.js";
import { listingsRoutes } from "./routes/listings.js";
import { swapRequestsRoutes } from "./routes/swap-requests.js";
import { messagesRoutes } from "./routes/messages.js";
import { reviewsRoutes } from "./routes/reviews.js";
import { eventsRoutes } from "./routes/events.js";
import { adminRoutes } from "./routes/admin.js";

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });
await app.register(jwt, { secret: config.jwtSecret });

app.decorate("authenticate", async function (request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({ error: "未登录或 Token 已过期" });
  }
});

// Health check
app.get("/health", async () => ({ status: "ok" }));

// API v1
app.register(
  async (v1) => {
    v1.get("/", async () => ({
      message: "趣换居 API",
      version: "1.0.0",
      docs: "/api/v1/openapi",
    }));

    await v1.register(authRoutes);
    await v1.register(listingsRoutes);
    await v1.register(swapRequestsRoutes);
    await v1.register(messagesRoutes);
    await v1.register(reviewsRoutes);
    await v1.register(eventsRoutes);
    await v1.register(adminRoutes);
  },
  { prefix: "/api/v1" }
);

await app.listen({ port: config.port, host: "0.0.0.0" });
