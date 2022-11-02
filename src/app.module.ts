import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';

import { BannerPromotionsModule } from './banner-promotions/banner-promotions.module';
import { LoggerModule } from './logger/logger.module';
import { FileHandlerModule } from './file-hander/file-handler.module';
import { ArticlesModule } from './articles/articles.module';
import { HotelsModule } from './hotels/hotels.module';
import { TourismModule } from './tourism/tourism.module';
import { envValidationSchema } from './common/utils';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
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
