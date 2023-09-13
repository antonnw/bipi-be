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
  if (process.env.APP_ENV != 'production') {
    app.enableCors({
      allowedHeaders: '*',
      origin: '*',
      credentials: true,
    });
  } else {
    app.enableCors({
      allowedHeaders: ['content-type'],
      origin: [process.env.FE_URL, process.env.FE_DOMAIN],
      credentials: true,
    });
  }

  app.use(
    session({
      secret: 'super-secret',
      resave: false,
      saveUninitialized: false,
    }),
  );

  await app.listen(3002);

  const currentUtcDateTime = getUtcDateTime();
  const currentJakartaDateTime = convertTimeZone(
    currentUtcDateTime,
    'Asia/Jakarta',
  );

  console.log({ currentUtcDateTime, currentJakartaDateTime });
}

bootstrap();
