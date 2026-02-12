import { Logger, ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import helmet from "helmet";

import { AppModule } from "./app.module";
import { PrismaService } from "./database/prisma.service";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true
  });
  const configService = app.get(ConfigService);

  app.use(helmet());
  app.enableCors({
    origin: configService.getOrThrow<string>("FRONTEND_URL"),
    credentials: true
  });
  app.setGlobalPrefix("api/v1");
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true
    })
  );

  const prismaService = app.get(PrismaService);
  await prismaService.enableShutdownHooks(app);

  const port = configService.getOrThrow<number>("PORT");
  await app.listen(port);

  Logger.log(`API listening on http://localhost:${port}/api/v1`, "Bootstrap");
}

bootstrap().catch((error) => {
  Logger.error(error, undefined, "Bootstrap");
  process.exit(1);
});
