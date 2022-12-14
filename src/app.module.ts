import {
  Module,
  NestModule,
  MiddlewareConsumer,
  RequestMethod,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AuthModule } from 'src/auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';

import { LoggerModule } from 'src/logger/logger.module';
import { FileHandlerModule } from 'src/file-hander/file-handler.module';
import { ArticlesModule } from 'src/articles/articles.module';
import { HotelsModule } from 'src/hotels/hotels.module';
import { TourismModule } from 'src/tourism/tourism.module';
import { UsersModule } from './user/user.module';
import { NotificationsModule } from 'src/notifications/notifications.module';
import { envValidationSchema } from './common/utils';
import { LimitListMiddleware } from './common/middlewares/limit-list.middleware';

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
    ArticlesModule,
    // HotelsModule,
    // TourismModule,
    NotificationsModule,
    UsersModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LimitListMiddleware)
      .forRoutes(
        { path: 'articles', method: RequestMethod.GET },
        { path: 'liked/articles', method: RequestMethod.GET },
        { path: 'bookmarked/articles', method: RequestMethod.GET },
        { path: 'categories', method: RequestMethod.GET },
        { path: 'countries', method: RequestMethod.GET },
        { path: 'cities', method: RequestMethod.GET },
        { path: 'tags', method: RequestMethod.GET },
        { path: 'users', method: RequestMethod.GET },
        { path: 'notifications', method: RequestMethod.GET },
      );
  }
}
