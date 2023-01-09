import { Module } from '@nestjs/common';
import { ArticleCommentsService } from './article-comments.service';
import { ArticleCommentsController } from './article-comments.controller';
import { NotificationsService } from 'src/notifications/notifications.service';

@Module({
  controllers: [ArticleCommentsController],
  providers: [ArticleCommentsService, NotificationsService],
})
export class ArticleCommentsModule {}
