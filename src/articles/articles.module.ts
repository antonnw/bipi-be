import { Module } from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { ArticlesController } from './articles.controller';
import { NotificationsService } from 'src/notifications/notifications.service';

@Module({
  controllers: [ArticlesController],
  providers: [ArticlesService, NotificationsService],
})
export class ArticlesModule {}
