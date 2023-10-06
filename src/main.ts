import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import * as session from 'express-session';
import * as bodyParser from 'body-parser';

import { AppModule } from './app.module';
import { convertTimeZone, getUtcDateTime } from './common/utils';

import {
  FacebookStrategy,
  GoogleStrategy,
  TwitterStrategy,
} from './auth/strategy';
import * as passport from 'passport';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
    }),
  );

  app.use(bodyParser.json({ limit: '50mb' }));
  app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
  app.enableCors({
    allowedHeaders: '*',
    origin: '*',
    methods: '*',
    credentials: true,
  });
  // kondisi cors dibawah masih belum bisa, sementara cross origin di enabled dari semua dulu.
  // if (process.env.APP_ENV != 'production') {
  //   app.enableCors({
  //     allowedHeaders: '*',
  //     origin: '*',
  //     methods: '*',
  //     credentials: true,
  //   });
  // } else {
  //   app.enableCors({
  //     origin: [process.env.FE_URL, process.env.FE_DOMAIN],
  //     methods: ['POST', 'PUT', 'DELET', 'GET', 'PATCH'],
  //     credentials: true,
  //   });
  // }

  app.use(
    session({
      secret: 'super-secret',
      resave: false,
      saveUninitialized: false,
    }),
  );

  app.use(passport.initialize());
  passport.use('google', new GoogleStrategy());
  passport.use('twitter', new TwitterStrategy());
  passport.use('facebook', new FacebookStrategy());

  await app.listen(3002);

  const currentUtcDateTime = getUtcDateTime();
  const currentJakartaDateTime = convertTimeZone(
    currentUtcDateTime,
    'Asia/Jakarta',
  );

  console.log({ currentUtcDateTime, currentJakartaDateTime });
}

bootstrap();
