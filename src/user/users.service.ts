import { Injectable, HttpStatus } from '@nestjs/common';
import { Traveler, User, UserSetting } from '@prisma/client';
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
      const users = await this.prisma.user.findMany({
        where: {
          isDeleted: false,
          ...(query.role == 'admin' && { isAdmin: true }),
          ...(query.role == 'traveler' && { isTraveler: true }),
          ...(query.role == 'merchant' && { isMerchant: true }),
        },
        include: {
          traveler: {
            include: {
              country: { select: { name: true } },
              province: { select: { name: true } },
              city: { select: { name: true } },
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

      users.forEach((user) => {
        this.deletePasswordAndGenerateImageUrl(user);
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
              country: { select: { name: true } },
              province: { select: { name: true } },
              city: { select: { name: true } },
            },
          },
          articles: {
            where: { isDeleted: false },
            include: {
              country: { select: { name: true } },
              city: { select: { name: true } },
              tags: { select: { name: true } },
              category: { select: { name: true } },
            },
          },
        },
      });

      user = this.deletePasswordAndGenerateImageUrl(user);

      user.articles = user.articles.map((article: any) => {
        article.readingTime = readingTime(article.content, {
          wordsPerMinute: ConfigEnum.WPM_READING_TIME,
        });

        return article;
      });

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
              country: { select: { name: true } },
              province: { select: { name: true } },
              city: { select: { name: true } },
            },
          },
          articles: {
            where: { isDeleted: false },
            include: {
              country: { select: { name: true } },
              city: { select: { name: true } },
              tags: { select: { name: true } },
              category: { select: { name: true } },
            },
          },
        },
      });

      user = this.deletePasswordAndGenerateImageUrl(user);

      user.articles = user.articles.map((article: any) => {
        article.readingTime = readingTime(article.content, {
          wordsPerMinute: ConfigEnum.WPM_READING_TIME,
        });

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
        where: { userId: loggedInUser.id, isDeleted: false },
        include: {
          article: {
            select: {
              id: true,
              title: true,
              slug: true,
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
              country: { select: { name: true } },
              province: { select: { name: true } },
              city: { select: { name: true } },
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
        if (dto.image) {
          const imagePath: string = AssetsDirEnum.TRAVELER_IMAGE;

          traveler.image &&
            this.fileHandler.deleteAssetFile(imagePath + traveler.image);

          uploadedFileName = this.fileHandler.handleAssetUpload(
            dto.image.base64,
            imagePath,
            dto.image.filename,
          );
        }

        const country = await tx.country.upsert({
          where: {
            name: dto.country,
          },
          update: {},
          create: {
            name: dto.country,
            createdBy: loggedInUser.id,
            createdAt: getUtcDateTime(),
            updatedAt: getUtcDateTime(),
          },
        });

        const province = await tx.province.upsert({
          where: {
            name: dto.province,
          },
          update: {},
          create: {
            name: dto.province,
            country: { connect: { id: country.id } },
            createdBy: loggedInUser.id,
            createdAt: getUtcDateTime(),
            updatedAt: getUtcDateTime(),
          },
        });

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
                country: { connect: { id: country.id } },
                province: { connect: { id: province.id } },
                city: {
                  connectOrCreate: {
                    where: { name: dto.city },
                    create: {
                      name: dto.city,
                      province: { connect: { id: province.id } },
                      createdBy: loggedInUser.id,
                      createdAt: getUtcDateTime(),
                      updatedAt: getUtcDateTime(),
                    },
                  },
                },
              },
            },
            updatedBy: loggedInUser.id,
            updatedAt: getUtcDateTime(),
          },
          include: {
            traveler: {
              include: {
                country: { select: { name: true } },
                province: { select: { name: true } },
                city: { select: { name: true } },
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

      return serviceData(
        messages.eng.user['get-user-statistic-success'],
        HttpStatus.OK,
        article,
      );
    } catch (error) {
      return errorHandler(messages.eng.user['get-user-statistic-fail'], error);
    }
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
