import "dotenv/config";

export const config = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT) || 3001,
  databaseUrl:
    process.env.DATABASE_URL ?? "postgresql://quhuanju:quhuanju_dev@localhost:5432/quhuanju",
  redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
  jwtSecret: process.env.JWT_SECRET ?? "dev_jwt_secret_change_in_production",
  smsDevCode: process.env.SMS_DEV_CODE ?? "123456",
  amapKey: process.env.AMAP_KEY,
} as const;
