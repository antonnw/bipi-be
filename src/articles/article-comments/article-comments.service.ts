import { Injectable, HttpStatus, Inject } from '@nestjs/common';
import { ArticleComment, PrismaClient, User } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

// import { PrismaService } from 'src/prisma/prisma.service';
import { NotificationsService } from 'src/notifications/notifications.service';
import { CommentArticleDto } from './dto';
import { NotificationType, AssetsDirEnum } from 'src/common/enum';
import { getUtcDateTime, errorHandler, serviceData } from 'src/common/utils';

import * as messages from 'src/common/messages.json';

@Injectable()
export class ArticleCommentsService {
  constructor(
    // private prisma: PrismaService,
    @Inject('bipi') private readonly prisma: PrismaClient,
    private notificationService: NotificationsService,
    private config: ConfigService,
  ) {}

  async getCommentsArticle(articleId: string) {
    try {
      const article = await this.prisma.article.findFirstOrThrow({
        where: { slug: articleId, isDeleted: false },
      });

      const comments: any = await this.prisma.articleComment.findMany({
        where: {
          isDeleted: false,
          articleId: article.id,
        },
        include: {
          user: {
            include: { traveler: true },
          },
          _count: {
            select: { commentLikes: true },
          },
        },
      });

      const transformedComments = await this.transformArticleComments(comments);

      return serviceData(
        messages.eng.article['get-comments-success'],
        HttpStatus.OK,
        transformedComments,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['get-comments-fail'], error);
    }
  }

  async transformArticleComments(comments: any) {
    comments.forEach((comment) => {
      delete comment.user.password;
      delete comment.user.tokenResetPassword;
      delete comment.user.tokenFcm;

      if (
        comment.user.traveler?.image &&
        !comment.user.traveler?.image.startsWith('http')
      ) {
        comment.user.traveler.image =
          // this.config.get('APP_URL') +
          // AssetsDirEnum.TRAVELER_IMAGE +
          comment.user.traveler.image;
      }
    });

    const parentComments = comments.filter((comment) => !comment.isSubComment);

    const subComments = comments.filter((comment) => comment.isSubComment);

    for (const subComment of subComments) {
      if (subComment.replyTo) {
        const user = await this.prisma.user.findFirst({
          where: { id: subComment.replyTo },
          include: { traveler: true },
        });

        delete user.password;
        delete user.tokenResetPassword;
        delete user.tokenFcm;

        subComment.replyToUser = user;
      }
    }

    const transformedComments = parentComments.map((parentComment) => {
      const subCommentsOfParent = subComments.filter(
        (subComment) => subComment.mainCommentId == parentComment.id,
      );

      return {
        ...parentComment,
        subComments: subCommentsOfParent,
      };
    });

    return transformedComments;
  }

  async commentArticle(articleId: string, user: User, dto: CommentArticleDto) {
    try {
      const article = await this.prisma.article.findFirstOrThrow({
        where: { slug: articleId, isDeleted: false },
        include: {
          user: {
            select: { id: true },
          },
        },
      });

      const comment = await this.prisma.$transaction(async (tx) => {
        const comment: ArticleComment = await tx.articleComment.create({
          data: {
            article: {
              connect: { id: article.id },
            },
            user: {
              connect: { id: user.id },
            },
            comment: dto.comment,
            isSubComment: dto.isSubComment,
            ...(dto.mainCommentId ? { mainCommentId: dto.mainCommentId } : {}),
            ...(dto.replyTo ? { replyTo: dto.replyTo } : {}),
            createdAt: getUtcDateTime(),
            createdBy: user.id,
          },
        });

        if (dto.isSubComment) {
          await this.notificationService.createNotification(
            user.id,
            dto.replyTo,
            article.id,
            {
              subject: `replied to your comment on ${article.title}`,
              description: dto.comment,
              type: NotificationType.COMMENT,
            },
            comment.id,
          );
        }

        await tx.article.update({
          where: { id: article.id },
          data: {
            comments: {
              increment: 1,
            },
          },
        });

        await tx.articleStatistic.create({
          data: {
            articleId: article.id,
            userId: user.id,
            referenceId: comment.id,
            comments: 1,
            createdAt: getUtcDateTime(),
          },
        });

        if (user.id !== article.user.id) {
          await this.notificationService.createNotification(
            user.id,
            article.user.id,
            article.id,
            {
              subject: `commented on your post`,
              description: dto.comment,
              type: NotificationType.COMMENT,
            },
            comment.id,
          );
        }

        return comment;
      });

      const comments: any = await this.prisma.articleComment.findMany({
        where: {
          isDeleted: false,
          articleId: article.id,
        },
        include: {
          user: {
            include: { traveler: true },
          },
          _count: {
            select: { commentLikes: true },
          },
        },
      });

      const allComments = await this.transformArticleComments(comments);

      return serviceData(
        messages.eng.article['create-comment-success'],
        HttpStatus.OK,
        { comment, allComments },
      );
    } catch (error) {
      return errorHandler(messages.eng.article['create-comment-fail'], error);
    }
  }

  async updateComment(commentId: string, dto: CommentArticleDto, user: User) {
    try {
      const comment = await this.prisma.articleComment.findFirstOrThrow({
        where: { id: commentId },
        include: {
          article: { select: { id: true } },
        },
      });

      const updatedComment = await this.prisma.articleComment.update({
        where: { id: commentId },
        data: {
          comment: dto.comment,
          updatedAt: getUtcDateTime(),
          updatedBy: user.id,
        },
      });

      const comments: any = await this.prisma.articleComment.findMany({
        where: {
          isDeleted: false,
          articleId: comment.article.id,
        },
        include: {
          user: {
            include: { traveler: true },
          },
          _count: {
            select: { commentLikes: true },
          },
        },
      });

      const allComments = await this.transformArticleComments(comments);

      return serviceData(
        messages.eng.article['update-comment-success'],
        HttpStatus.OK,
        { comment: updatedComment, allComments },
      );
    } catch (error) {
      return errorHandler(messages.eng.article['update-comment-fail'], error);
    }
  }

  async likeComment(id: string, user: User) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const articleComment = await tx.articleComment.findFirstOrThrow({
          where: { id, isDeleted: false },
          include: {
            user: {
              select: { id: true },
            },
            article: true,
          },
        });

        const isLiked = await tx.commentLike.findFirst({
          where: { commentId: id, userId: user.id },
        });

        if (isLiked) {
          await tx.commentLike.delete({
            where: { id: isLiked.id },
          });

          // get num of likes
          const commentLikes = await tx.commentLike.count({
            where: { commentId: id },
          });

          return serviceData(
            messages.eng.article['comment-already-liked'],
            HttpStatus.OK,
            {
              isLike: false,
              commentLikes,
            },
          );
        }

        await tx.commentLike.create({
          data: {
            comment: {
              connect: { id },
            },
            user: {
              connect: { id: user.id },
            },
            createdAt: getUtcDateTime(),
            createdBy: user.id,
          },
        });

        if (articleComment.user.id !== user.id) {
          await this.notificationService.createNotification(
            user.id,
            articleComment.user.id,
            articleComment.article.id,
            {
              subject: `liked your comment on ${articleComment.article.title}`,
              description: articleComment.comment,
              type: NotificationType.COMMENT,
            },
          );
        }

        const commentLikes = await tx.commentLike.count({
          where: { commentId: id },
        });

        return serviceData(
          messages.eng.article['like-comment-success'],
          HttpStatus.OK,
          {
            isLike: true,
            commentLikes,
          },
        );
      });
    } catch (error) {
      return errorHandler(messages.eng.article['like-comment-fail'], error);
    }
  }

  async deleteComment(commentId: string, user: User) {
    try {
      const comment = await this.prisma.$transaction(async (tx) => {
        const comment = await tx.articleComment.findFirstOrThrow({
          where: { id: commentId },
          include: { article: { select: { id: true } } },
        });

        await tx.articleComment.update({
          where: { id: commentId },
          data: {
            deletedAt: getUtcDateTime(),
            isDeleted: true,
            updatedAt: getUtcDateTime(),
            updatedBy: user.id,
          },
        });

        const subComments: any = await tx.articleComment.updateMany({
          where: { mainCommentId: commentId },
          data: {
            deletedAt: getUtcDateTime(),
            isDeleted: true,
            updatedAt: getUtcDateTime(),
            updatedBy: user.id,
          },
        });

        await tx.articleStatistic.create({
          data: {
            articleId: comment.article.id,
            userId: user.id,
            comments: -(subComments.count || 0),
            createdAt: getUtcDateTime(),
          },
        });

        await tx.articleStatistic.deleteMany({
          where: {
            articleId: comment.article.id,
            userId: user.id,
            referenceId: comment.id,
          },
        });

        await tx.article.update({
          where: { id: comment.articleId },
          data: {
            comments: {
              decrement: 1 + subComments.count,
            },
          },
        });

        return comment;
      });

      const comments: any = await this.prisma.articleComment.findMany({
        where: {
          isDeleted: false,
          articleId: comment.article.id,
        },
        include: {
          user: {
            include: { traveler: true },
          },
          _count: {
            select: { commentLikes: true },
          },
        },
      });

      const allComments = await this.transformArticleComments(comments);

      return serviceData(
        messages.eng.article['delete-comment-success'],
        HttpStatus.OK,
        { allComments },
      );
    } catch (error) {
      return errorHandler(messages.eng.article['delete-comment-fail'], error);
    }
  }
}
