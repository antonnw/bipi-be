import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as Joi from '@hapi/joi';

import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';

import { BannerPromotionsModule } from './banner-promotions/banner-promotions.module';
import { LoggerModule } from './logger/logger.module';
import { FileHandlerModule } from './file-hander/file-handler.module';
import { ArticlesModule } from './articles/articles.module';
import { HotelsModule } from './hotels/hotels.module';
import { TourismModule } from './tourism/tourism.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        PORT: Joi.number().required(),
        APP_ENV: Joi.string().required(),
        APP_URL: Joi.string().required(),
        DATABASE_URL: Joi.string().required(),
        JWT_SECRET: Joi.string().required(),
        JWT_EXPIRES_IN: Joi.string().required(),
        PATH_BANNER_IMAGE: Joi.string().required(),
        PATH_ARTICLE_IMAGE: Joi.string().required(),
        PATH_HOTEL_IMAGE: Joi.string().required(),
        PATH_TOURISM_IMAGE: Joi.string().required(),
        GOOGLE_CLIENT_ID: Joi.string().required(),
        GOOGLE_CLIENT_SECRET: Joi.string().required(),
      }),
    }),
    PrismaModule,
    LoggerModule,
    FileHandlerModule,
    AuthModule,
    BannerPromotionsModule,
    ArticlesModule,
    HotelsModule,
    TourismModule,
  ],
})
export class AppModule {}
