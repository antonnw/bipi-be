import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as session from 'express-session';
import * as bodyParser from 'body-parser';

import { AppModule } from './app.module';
import { convertTimeZone, getUtcDateTime } from './common/utils';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
    }),
  );

  app.use(bodyParser.json({ limit: '50mb' }));
  app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
  app.enableCors();

  app.use(
    session({
      secret: 'super-secret',
      resave: false,
      saveUninitialized: false,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Bipi Rest API Documentation')
    .setDescription('The Bipi API description')
    .setVersion('1.0')
    .addTag('bipi')
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument);

  await app.listen(3002);

  const currentUtcDateTime = getUtcDateTime();
  const currentJakartaDateTime = convertTimeZone(
    currentUtcDateTime,
    'Asia/Jakarta',
  );

  console.log({ currentUtcDateTime, currentJakartaDateTime });
}

bootstrap();
