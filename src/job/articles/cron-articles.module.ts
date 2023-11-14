import { Module } from '@nestjs/common';
import { DeleteExpiredArticlesJob } from './delete-expired-articles.job'; // Gantilah dengan path yang sesuai

@Module({
  providers: [DeleteExpiredArticlesJob],
})
export class CronArticles {}
