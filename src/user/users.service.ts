import { Injectable, HttpStatus } from '@nestjs/common';
import { User } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

import { PrismaService } from '../prisma/prisma.service';
import { LoggerService } from 'src/logger/logger.service';
import { FileHandlerService } from 'src/file-hander/file-handler.service';
import { UpdateProfileDto, UpdateUserSettingDto } from './dto';
import {
  serviceData,
  getUtcDateTime,
  errorHandler,
  readingTime,
} from 'src/common/utils';
import { AssetsDirEnum, ConfigEnum, ArticleStatus } from 'src/common/enum';
import * as messages from 'src/common/messages.json';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private fileHandler: FileHandlerService,
    private config: ConfigService,
    private logger: LoggerService,
  ) {}

  async findAll(query) {
    try {
      const users: any = await this.prisma.user.findMany({
        where: {
          isDeleted: false,
          ...(query.role == 'admin' && { isAdmin: true }),
          ...(query.role == 'traveler' && { isTraveler: true }),
          ...(query.role == 'merchant' && { isMerchant: true }),
        },
        include: {
          traveler: {
            include: {
              country: { select: { id: true, name: true } },
              city: { select: { id: true, name: true } },
            },
          },
          _count: {
            select: { articles: true },
          },
        },
        orderBy: {
          ...(query.orderBy && { [query.orderBy]: query.order }),
          ...(query.topContributor === 'true' && {
            articles: { _count: 'desc' },
          }),
        },
        skip: parseInt(query.page)
          ? (parseInt(query.page) - 1) * parseInt(query.limit)
          : 0,
        take: parseInt(query.limit),
      });

      users.forEach(async (user) => {
        let articleLikes = 0;
        user = this.deletePasswordAndGenerateImageUrl(user);

        user.articles = await this.prisma.article.findMany({
          where: { userId: user.id, isDeleted: false },
          include: {
            country: { select: { id: true, name: true } },
            city: { select: { id: true, name: true } },
            tags: { select: { id: true, name: true } },
            category: { select: { id: true, name: true } },
          },
          orderBy: { views: 'desc' },
          take: parseInt(query.limitTopArticle ?? 3),
        });

        if (user.articles) {
          user.articles.forEach((article) => {
            article.image =
              this.config.get('APP_URL') +
              AssetsDirEnum.ARTICLE_IMAGE +
              article.image;
          });
          articleLikes = user.articles.reduce(
            (acc, article) => acc + article.likes,
            0,
          );
        }

        user.articleLikes = articleLikes;
      });

      if (query.random == 'true') {
        users.sort(() => Math.random() - Math.random());
      }

      return serviceData(
        messages.eng.user['get-users-success'],
        HttpStatus.OK,
        users,
      );
    } catch (error) {
      return errorHandler(messages.eng.user['get-users-fail'], error);
    }
  }

  async profile(username: string) {
    try {
      let user: any = await this.prisma.user.findFirstOrThrow({
        where: { username, isDeleted: false, isBlocked: false },
        include: {
          traveler: {
            include: {
              country: { select: { id: true, name: true } },
              city: { select: { id: true, name: true } },
            },
          },
          articles: {
            where: { isDeleted: false },
            include: {
              country: { select: { id: true, name: true } },
              city: { select: { id: true, name: true } },
              tags: { select: { id: true, name: true } },
              category: { select: { id: true, name: true } },
            },
          },
        },
      });

      user = this.deletePasswordAndGenerateImageUrl(user);

      let totalViews = 0;
      let totalLikes = 0;
      let totalComments = 0;
      let totalBookmarks = 0;
      let totalEngagement = 0;

      user.articles = user.articles.map((article: any) => {
        article.readingTime = readingTime(article.content, {
          wordsPerMinute: ConfigEnum.WPM_READING_TIME,
        });

        totalViews += article.views;
        totalLikes += article.likes;
        totalComments += article.comments;
        totalBookmarks += article.bookmarks;

        totalEngagement +=
          totalViews + totalLikes + totalComments + totalBookmarks;

        return article;
      });

      user.statistic = {
        totalViews,
        totalLikes,
        totalComments,
        totalBookmarks,
        totalEngagement,
      };

      return serviceData(
        messages.eng.user['get-profile-success'],
        HttpStatus.OK,
        user,
      );
    } catch (error) {
      return errorHandler(messages.eng.user['get-profile-fail'], error);
    }
  }

  async accountArticles(loggedInUser: User) {
    try {
      let user: any = await this.prisma.user.findFirstOrThrow({
        where: { id: loggedInUser.id, isDeleted: false, isBlocked: false },
        include: {
          traveler: {
            include: {
              country: { select: { id: true, name: true } },
              city: { select: { id: true, name: true } },
            },
          },
          articles: {
            where: { isDeleted: false },
            include: {
              country: { select: { id: true, name: true } },
              city: { select: { id: true, name: true } },
              tags: { select: { id: true, name: true } },
              category: { select: { id: true, name: true } },
            },
          },
        },
      });

      user = this.deletePasswordAndGenerateImageUrl(user);

      // sort user.articles by createdAt DESC
      user.articles = user.articles.sort((a, b) => {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });

      user.articles = user.articles.map((article: any) => {
        article.readingTime = readingTime(article.content, {
          wordsPerMinute: ConfigEnum.WPM_READING_TIME,
        });

        article.image =
          this.config.get('APP_URL') +
          AssetsDirEnum.ARTICLE_IMAGE +
          article.image;

        return article;
      });

      const userArticles = user.articles;
      // remove all data inside user.article
      user.articles = {};

      user.articles.draft = userArticles.filter(
        (article) => article.publishStatus == ArticleStatus.DRAFT,
      );

      user.articles.review = userArticles.filter(
        (article) =>
          article.publishStatus == ArticleStatus.REVIEW ||
          article.publishStatus == ArticleStatus.REJECTED,
      );

      user.articles.published = userArticles.filter(
        (article) => article.publishStatus == ArticleStatus.PUBLISHED,
      );

      const comments: any = await this.prisma.articleComment.findMany({
        where: {
          userId: loggedInUser.id,
          isDeleted: false,
          article: { isDeleted: false },
        },
        include: {
          article: {
            select: {
              id: true,
              title: true,
              slug: true,
              image: true,
            },
          },
        },
      });

      for (const comment of comments) {
        if (comment.replyTo) {
          const user = await this.prisma.user.findFirst({
            where: { id: comment.replyTo },
            include: { traveler: true },
          });

          delete user.password;
          delete user.tokenResetPassword;
          delete user.tokenFcm;

          comment.replyToUser = user;
        }

        comment.article.image =
          this.config.get('APP_URL') +
          AssetsDirEnum.ARTICLE_IMAGE +
          comment.article.image;
      }

      user.comments = comments;

      return serviceData(
        messages.eng.user['get-profile-success'],
        HttpStatus.OK,
        user,
      );
    } catch (error) {
      return errorHandler(messages.eng.user['get-profile-fail'], error);
    }
  }

  async settingProfile(loggedInUser: User) {
    try {
      let user: any = await this.prisma.user.findFirstOrThrow({
        where: { id: loggedInUser.id, isDeleted: false, isBlocked: false },
        include: {
          traveler: {
            include: {
              country: { select: { id: true, name: true } },
              city: { select: { id: true, name: true } },
            },
          },
          userSetting: true,
        },
      });

      user = this.deletePasswordAndGenerateImageUrl(user);

      return serviceData(
        messages.eng.user['get-profile-success'],
        HttpStatus.OK,
        user,
      );
    } catch (error) {
      return errorHandler(messages.eng.user['get-profile-fail'], error);
    }
  }

  async updateSettingProfile(dto: UpdateProfileDto, loggedInUser: User) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const traveler = await this.prisma.traveler.findFirst({
          where: { userId: loggedInUser.id },
        });

        if (!traveler) {
          return serviceData(
            'Update profile',
            HttpStatus.BAD_REQUEST,
            'Traveler data not found',
          );
        }

        let uploadedFileName = '';
        if (dto.image?.filename !== traveler.image) {
          const imagePath: string = AssetsDirEnum.TRAVELER_IMAGE;

          traveler.image &&
            this.fileHandler.deleteAssetFile(imagePath + traveler.image);

          uploadedFileName = this.fileHandler.handleAssetUpload(
            dto.image.base64,
            imagePath,
            dto.image.filename,
          );
        }

        let updatedUser = await tx.user.update({
          where: { id: loggedInUser.id },
          data: {
            email: dto.email,
            username: dto.username,
            traveler: {
              update: {
                occupation: dto.occupation,
                name: dto.name,
                birthDate: new Date(dto.birthDate),
                bio: dto.bio,
                gender: dto.gender,
                image: dto.image ? uploadedFileName : traveler.image,
                country: { connect: { id: dto.countryId } },
                city: { connect: { id: dto.cityId } },
              },
            },
            updatedBy: loggedInUser.id,
            updatedAt: getUtcDateTime(),
          },
          include: {
            traveler: {
              include: {
                country: { select: { id: true, name: true } },
                city: { select: { id: true, name: true } },
              },
            },
          },
        });

        updatedUser = this.deletePasswordAndGenerateImageUrl(updatedUser);

        return serviceData(
          messages.eng.user['update-profile-success'],
          HttpStatus.OK,
          updatedUser,
        );
      });
    } catch (error) {
      return errorHandler(messages.eng.user['update-profile-fail'], error);
    }
  }

  async updateSetting(dto: UpdateUserSettingDto, user: User) {
    try {
      const updatedUserSetting = await this.prisma.userSetting.update({
        where: { userId: user.id },
        data: {
          ...dto,
          updatedAt: getUtcDateTime(),
        },
      });

      return serviceData(
        messages.eng.user['update-user-setting-success'],
        HttpStatus.OK,
        updatedUserSetting,
      );
    } catch (error) {
      return errorHandler(messages.eng.user['update-user-setting-fail'], error);
    }
  }

  async articlesStatistic(user: User) {
    try {
      const articles: any = await this.prisma.article.findMany({
        where: { userId: user.id, isDeleted: false },
      });

      let totalViews = 0;
      let totalLikes = 0;
      let totalComments = 0;
      let totalBookmarks = 0;
      let totalEngagement = 0;

      const articleReads = await this.prisma.articleRead.findMany({
        where: { article: { userId: user.id, isDeleted: false } },
        select: {
          createdAt: true,
        },
      });

      const articleBookmarks = await this.prisma.articleBookmark.findMany({
        where: { article: { userId: user.id, isDeleted: false } },
        select: {
          createdAt: true,
        },
      });

      const articleFavorites = await this.prisma.articleFavorite.findMany({
        where: { article: { userId: user.id, isDeleted: false } },
        select: {
          createdAt: true,
        },
      });

      const articleComments = await this.prisma.articleComment.findMany({
        where: {
          article: { userId: user.id, isDeleted: false },
          isDeleted: false,
        },
        select: {
          createdAt: true,
        },
      });

      const articleReadsSummary = await this.getSummaryByYear(articleReads);

      const articleBookmarksSummary = await this.getSummaryByYear(
        articleBookmarks,
      );
      const articleFavoritesSummary = await this.getSummaryByYear(
        articleFavorites,
      );
      const articleCommentsSummary = await this.getSummaryByYear(
        articleComments,
      );

      articles.forEach((article) => {
        article.readingTime = readingTime(article.content, {
          wordsPerMinute: ConfigEnum.WPM_READING_TIME,
        });

        totalViews += article.views;
        totalLikes += article.likes;
        totalComments += article.comments;
        totalBookmarks += article.bookmarks;

        totalEngagement +=
          totalViews + totalLikes + totalComments + totalBookmarks;

        article.image =
          this.config.get('APP_URL') +
          AssetsDirEnum.ARTICLE_IMAGE +
          article.image;
      });

      return serviceData(
        messages.eng.user['get-user-statistic-success'],
        HttpStatus.OK,
        {
          summary: {
            totalViews,
            totalLikes,
            totalComments,
            totalBookmarks,
            totalEngagement,
            articleReadsSummary,
            articleBookmarksSummary,
            articleFavoritesSummary,
            articleCommentsSummary,
          },
          articles,
        },
      );
    } catch (error) {
      return errorHandler(messages.eng.user['get-user-statistic-fail'], error);
    }
  }

  async articleStatistic(articleId: string, user: User) {
    try {
      const article: any = await this.prisma.article.findFirstOrThrow({
        where: { id: articleId, isDeleted: false },
      });

      article.image =
        this.config.get('APP_URL') +
        AssetsDirEnum.ARTICLE_IMAGE +
        article.image;

      if (article.userId !== user.id) {
        return serviceData(
          messages.eng.user['get-user-statistic-fail'],
          HttpStatus.FORBIDDEN,
          null,
          { message: 'Unauthorized access to article' },
        );
      }

      article.engagement =
        article.views + article.likes + article.bookmarks + article.comments;

      // get summary of articleRead, articleBookmark, articleFavorite groub by year
      const articleReads = await this.prisma.articleRead.findMany({
        where: { articleId },
        select: {
          createdAt: true,
        },
      });

      const articleBookmarks = await this.prisma.articleBookmark.findMany({
        where: { articleId },
        select: {
          createdAt: true,
        },
      });

      const articleFavorites = await this.prisma.articleFavorite.findMany({
        where: { articleId },
        select: {
          createdAt: true,
        },
      });

      const articleReadsSummary = await this.getSummaryByYear(articleReads);

      const articleBookmarksSummary = await this.getSummaryByYear(
        articleBookmarks,
      );

      const articleFavoritesSummary = await this.getSummaryByYear(
        articleFavorites,
      );

      const articleReadsSum: any = await this.prisma.articleRead.findMany({
        where: { articleId },
        include: {
          user: {
            include: {
              traveler: { include: { city: true } },
            },
          },
        },
      });

      console.log(articleReadsSum[0].user.traveler.city);

      let males = 0;
      let females = 0;
      articleReadsSum.forEach((item) => {
        if (item.user.traveler.gender === 'Male') {
          males += 1;
        }

        if (item.user.traveler.gender === 'Female') {
          females += 1;
        }
      });

      article.summary = {
        articleReadsSummary,
        articleBookmarksSummary,
        articleFavoritesSummary,
        articleGenderSummary: { males, females },
      };

      return serviceData(
        messages.eng.user['get-user-statistic-success'],
        HttpStatus.OK,
        { article },
      );
    } catch (error) {
      return errorHandler(messages.eng.user['get-user-statistic-fail'], error);
    }
  }

  getWeekNumber(date) {
    const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    return Math.ceil((date.getDate() + firstDayOfMonth.getDay()) / 7);
  }

  async getSummaryByYear(data: any) {
    const summary: any = {
      years: {},
    };

    data.forEach((item) => {
      const date = new Date(item.createdAt);
      const year = date.getFullYear();

      const month = date.getMonth();
      const week = this.getWeekNumber(date);

      if (!summary.years[year]) {
        summary.years[year] = {
          month: {},
        };
      } else {
        if (!summary.years[year].month[month]) {
          summary.years[year].month[month] = 1;
        } else {
          summary.years[year].month[month] += 1;
        }
      }
    });

    return summary;
  }

  deletePasswordAndGenerateImageUrl(user) {
    delete user.password;
    delete user.tokenResetPassword;
    delete user.tokenFcm;

    if (user.traveler?.image && !user.traveler?.image.startsWith('http')) {
      user.traveler.image =
        this.config.get('APP_URL') +
        AssetsDirEnum.TRAVELER_IMAGE +
        user.traveler.image;
    }

    return user;
  }
}
