import Fastify from "fastify";
import cors from "@fastify/cors";

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });

// Health check
app.get("/health", async () => ({ status: "ok" }));

// API v1
app.get("/api/v1", async () => ({
  message: "趣换居 API",
  version: "1.0.0",
}));

const port = Number(process.env.PORT) || 3001;
await app.listen({ port, host: "0.0.0.0" });
