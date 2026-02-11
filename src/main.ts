import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';
import { envs } from './config';
import { DomainExceptionFilter } from './customer/infrastructure/filters/domain-exception.filter';

const logger = new Logger('Main');
const port = envs.port;
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new DomainExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  const config = new DocumentBuilder()
    .setTitle('Customer Management API')
    .setDescription('API for managing customers with hexagonal architecture')
    .setVersion('1.0')
    .addTag('customers')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  await app.listen(port);
  logger.log(`Swagger documentation available at http://localhost:${port}/api`);
}

bootstrap()
  .then(() => {
    logger.log(`Server is running on port ${port}`);
  })
  .catch((error) => {
    logger.error('Error starting the server:', error);
  });
