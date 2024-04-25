import { Inject, Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
// import { PrismaService } from 'src/prisma/prisma.service';

import { FileHandlerService } from 'src/file-hander/file-handler.service';
import { getFileName } from 'src/common/utils';
import { AssetsDirEnum } from 'src/common/enum';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class DeleteExpiredArticlesJob {
  constructor(
    // private readonly prisma: PrismaService,
    @Inject('bipi') private readonly prisma: PrismaClient,
    private fileHandler: FileHandlerService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleCron() {
    const passThirtyDays = new Date(
      new Date().getTime() - 30 * 24 * 60 * 60 * 1000,
    );

    const remotePath =
      AssetsDirEnum.ARTICLE_IMAGE_FTP + AssetsDirEnum.DELETED_FOLDER_FTP;

    const articlesToDelete = await this.prisma.article.findMany({
      where: {
        isDeleted: true,
        deletedAt: {
          lt: passThirtyDays,
        },
      },
    });

    for (const article of articlesToDelete) {
      // delete data di table article gallery - perlu menghapus foto nya juga di ftp
      const articleGalleries = await this.prisma.articleGallery.findMany({
        where: { articleId: article.id },
      });

      for (const articleGallery of articleGalleries) {
        const galleryImage: string = getFileName(articleGallery?.image);

        const isFileExist = await this.fileHandler.checkAssetFTPExist(
          remotePath + galleryImage,
        );

        if (isFileExist) {
          this.fileHandler.removeAssetFTP(remotePath + galleryImage);
        }
      }

      await this.prisma.articleGallery.deleteMany({
        where: { articleId: article.id },
      });

      // delete data di table article favorite / like.
      await this.prisma.articleFavorite.deleteMany({
        where: { articleId: article.id },
      });

      // delete data di table article bookmark.
      await this.prisma.articleBookmark.deleteMany({
        where: { articleId: article.id },
      });

      // delete data di table article statistik.
      await this.prisma.articleStatistic.deleteMany({
        where: { articleId: article.id },
      });

      // find comments yang punya relasi dengan article yang dihapus.
      const commentsToDelete = await this.prisma.articleComment.findMany({
        where: { articleId: article.id },
      });

      for (const comment of commentsToDelete) {
        // delete data comment like (child dari table comment)
        await this.prisma.commentLike.deleteMany({
          where: { commentId: comment.id },
        });
      }

      // delete data di table article comment.
      await this.prisma.articleComment.deleteMany({
        where: { articleId: article.id },
      });

      // delete data di table activity log, (jika perlu).
      await this.prisma.activityLog.deleteMany({
        where: { targetId: article.id },
      });

      // delete article file image

      const articleImage: string = getFileName(article?.image);
      const isFileExist = await this.fileHandler.checkAssetFTPExist(
        remotePath + articleImage,
      );

      if (isFileExist) {
        this.fileHandler.removeAssetFTP(remotePath + articleImage);
      }
    }

    // delete article main
    await this.prisma.article.deleteMany({
      where: {
        isDeleted: true,
        deletedAt: {
          lt: passThirtyDays,
        },
      },
    });

    console.log(`deleting ${articlesToDelete.length} articles `);
  }
}
