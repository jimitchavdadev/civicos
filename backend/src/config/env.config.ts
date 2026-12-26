export interface AppConfig {
  port: number;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsOrigin: string;
  redisHost: string;
  redisPort: number;
  otelServiceName: string;
}

export function loadConfig(): AppConfig {
  return {
    port: Number(process.env.PORT ?? 14101),
    jwtSecret: process.env.JWT_SECRET ?? 'civicos-local-dev-jwt-secret-change-in-prod',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '8h',
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:13101,http://127.0.0.1:13101',
    redisHost: process.env.REDIS_HOST ?? '127.0.0.1',
    redisPort: Number(process.env.REDIS_PORT ?? 16401),
    otelServiceName: process.env.OTEL_SERVICE_NAME ?? 'civicos-api',
  };
}
