import { Module } from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { ArticlesController } from './articles.controller';
import { NotificationsService } from 'src/notifications/notifications.service';
import { ArticleCommentsModule } from './article-comments/article-comments.module';

@Module({
  controllers: [ArticlesController],
  providers: [ArticlesService, NotificationsService],
  imports: [ArticleCommentsModule],
})
export class ArticlesModule {}
