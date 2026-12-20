import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { loadConfig } from './config/env.config';
import { initTelemetry, shutdownTelemetry } from './telemetry/otel';

async function bootstrap(): Promise<void> {
  const cfg = loadConfig();
  initTelemetry(cfg.otelServiceName);

  const app = await NestFactory.create(AppModule);
  app.use(helmet());
  app.enableCors({
    origin: cfg.corsOrigin.split(',').map((s) => s.trim()),
    credentials: true,
  });

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('CivicOS API')
    .setDescription('Municipal Operations Platform REST API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const doc = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, doc);

  app.enableShutdownHooks();
  await app.listen(cfg.port);

  process.on('SIGTERM', () => {
    void shutdownTelemetry();
  });
}

void bootstrap();
