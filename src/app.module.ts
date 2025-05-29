import {
  Module,
  NestModule,
  MiddlewareConsumer,
  RequestMethod,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ScheduleModule } from '@nestjs/schedule';

import { AuthModule } from 'src/auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { LoggerModule } from 'src/logger/logger.module';
import { FileHandlerModule } from 'src/file-hander/file-handler.module';
import { ArticlesModule } from 'src/articles/articles.module';
// import { HotelsModule } from 'src/hotels/hotels.module';
// import { TourismModule } from 'src/tourism/tourism.module';
import { UsersModule } from './user/user.module';
import { AppConfigModule } from 'src/app-config/app-config.module';
import { NotificationsModule } from 'src/notifications/notifications.module';
import { envValidationSchema } from './common/utils';

import {
  LimitListMiddleware,
  LogsMiddleware,
  HeaderAuthorization,
} from './common/middlewares';

import { MailModule } from './mail/mail.module';
import { CronArticles } from './job/articles/cron-articles.module';
import { ItineraryModule } from './itinerary/itinerary.module';
import { FeedbackModule } from './feedback/feedback.module';
import { ChatModule } from './chat/chat.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    ServeStaticModule.forRoot({
      serveRoot: '/assets',
      rootPath: 'assets',
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    LoggerModule,
    FileHandlerModule,
    AuthModule,
    ArticlesModule,
    // HotelsModule,
    // TourismModule,
    AppConfigModule,
    NotificationsModule,
    UsersModule,
    MailModule,
    CronArticles,
    ItineraryModule,
    FeedbackModule,
    ChatModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LogsMiddleware).forRoutes('*');
    consumer
      .apply(HeaderAuthorization)
      .exclude('/', 'auth/login', 'auth/google', 'auth/google/callback')
      .forRoutes('*');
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
        { path: 'configs', method: RequestMethod.GET },
        { path: 'itinerary', method: RequestMethod.GET },
      );
  }
}
