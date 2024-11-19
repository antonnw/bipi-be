import { Injectable, HttpStatus, Inject } from '@nestjs/common';
import { PrismaClient, User } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

// import { PrismaService } from '../prisma/prisma.service';
import { LoggerService } from 'src/logger/logger.service';
import { FileHandlerService } from 'src/file-hander/file-handler.service';
import {
  FollowUserDTO,
  UpdateProfileDto,
  UpdateUserPasswordDto,
  UpdateUserSettingDto,
} from './dto';
import {
  serviceData,
  getUtcDateTime,
  errorHandler,
  readingTime,
  getFileName,
  Constants,
} from 'src/common/utils';
import { AssetsDirEnum, ConfigEnum, ArticleStatus } from 'src/common/enum';
import * as messages from 'src/common/messages.json';
import * as bcrypt from 'bcryptjs';
import { ActivityLog as activityEnum } from 'src/common/enum/activity-log.enum';

@Injectable()
export class UsersService {
  constructor(
    // private prisma: PrismaService,
    @Inject('bipi') private readonly prisma: PrismaClient,
    @Inject('bipi_log') private readonly bipiLog: PrismaClient,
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
          where: {
            userId: user.id,
            isDeleted: false,
            publishStatus: ArticleStatus.PUBLISHED,
          },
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
              // this.config.get('APP_URL') +
              // AssetsDirEnum.ARTICLE_IMAGE +
              article.image;

            article.readingTime = readingTime(article.content, {
              wordsPerMinute: ConfigEnum.WPM_READING_TIME,
            });
          });
        }

        const likes = await this.prisma.article.findMany({
          where: {
            isDeleted: false,
            publishStatus: ArticleStatus.PUBLISHED,
            userId: user.id,
          },
          select: {
            likes: true,
          },
          orderBy: { likes: 'desc' },
        });

        likes.forEach((like) => {
          articleLikes += like.likes;
        });

        user.articleLikes = articleLikes;

        user.articleTotal = likes.length;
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
            where: { isDeleted: false, publishStatus: ArticleStatus.PUBLISHED },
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

      const getFollower = await this.prisma.userFollows.findMany({
        where: { followedId: user.id, isDeleted: false },
        select: {
          userFollower: {
            select: {
              id: true,
              username: true,
              traveler: {
                select: {
                  name: true,
                  image: true,
                },
              },
            },
          },
        },
      });

      const getFollowed = await this.prisma.userFollows.findMany({
        where: { followerId: user.id, isDeleted: false },
        select: {
          userFollowed: {
            select: {
              id: true,
              username: true,
              traveler: {
                select: {
                  name: true,
                  image: true,
                },
              },
            },
          },
        },
      });

      //reform data follower
      const follower = getFollower.map((follower) => ({
        id: follower.userFollower.id,
        username: follower.userFollower.username,
        name: follower.userFollower.traveler.name,
        image: follower.userFollower.traveler.image,
      }));

      //reform data follower
      const followed = getFollowed.map((followed) => ({
        id: followed.userFollowed.id,
        username: followed.userFollowed.username,
        name: followed.userFollowed.traveler.name,
        image: followed.userFollowed.traveler.image,
      }));

      user.follows = {
        followers: {
          data: follower,
          total: getFollower.length,
        },
        followed: {
          data: followed,
          total: getFollowed.length,
        },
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
            // where: { isDeleted: false },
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
      user.articles.sort((a, b) => {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });

      for (const article of user.articles) {
        const searchGalleryCover = await this.prisma.articleGallery.findFirst({
          where: { articleId: article.id, isCover: true },
          select: { id: true, image: true, imageCaption: true },
        });

        article.readingTime = readingTime(article.content, {
          wordsPerMinute: ConfigEnum.WPM_READING_TIME,
        });

        article.thumbnail = searchGalleryCover
          ? searchGalleryCover.image
          : article.image
          ? article.image
          : Constants.FALLBACK_IMAGE_ARTICLE;
      }

      // user.articles = user.articles.map((article: any) => {
      //   article.readingTime = readingTime(article.content, {
      //     wordsPerMinute: ConfigEnum.WPM_READING_TIME,
      //   });

      //   article.image =
      //     // this.config.get('APP_URL') +
      //     // AssetsDirEnum.ARTICLE_IMAGE +
      //     article.image;

      //   return article;
      // });

      const userArticles = user.articles;
      // remove all data inside user.article
      user.articles = {};

      user.articles.draft = userArticles.filter(
        (article) =>
          article.publishStatus == ArticleStatus.DRAFT && !article.isDeleted,
      );

      user.articles.review = userArticles.filter(
        (article) =>
          (article.publishStatus == ArticleStatus.REVIEW ||
            article.publishStatus == ArticleStatus.REJECTED) &&
          !article.isDeleted,
      );

      user.articles.published = userArticles.filter(
        (article) =>
          article.publishStatus == ArticleStatus.PUBLISHED &&
          !article.isDeleted,
      );

      user.articles.deleted = userArticles.filter(
        (article: any) => article.isDeleted,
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
              thumbnail: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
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
        const checkDuplicateEmail = await tx.user.findMany({
          where: {
            email: dto.email,
            NOT: {
              id: loggedInUser.id,
            },
          },
        });

        if (checkDuplicateEmail.length > 0) {
          return serviceData(
            messages.eng.user['update-profile-fail'],
            HttpStatus.BAD_REQUEST,
            { message: 'Email has already been taken' },
          );
        }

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

        const currentPhotoProfile = getFileName(traveler?.image);

        let uploadedFileName = '';
        if (dto.image && dto.image?.filename !== currentPhotoProfile) {
          const imagePath: string = AssetsDirEnum.TRAVELER_IMAGE;
          const remotePath: string = AssetsDirEnum.TRAVELER_IMAGE_FTP;

          uploadedFileName = this.fileHandler.handleAssetUpload(
            dto.image.base64,
            imagePath,
            dto.image.filename,
          );

          const resultUploadFtp: any = await this.fileHandler.uploadAssetFTP(
            uploadedFileName,
            imagePath,
            remotePath,
          );

          if (resultUploadFtp.code === 226) {
            this.fileHandler.deleteAssetFile(imagePath + uploadedFileName);

            const isFileExist = await this.fileHandler.checkAssetFTPExist(
              remotePath + currentPhotoProfile,
            );

            if (isFileExist) {
              this.fileHandler.removeAssetFTP(remotePath + currentPhotoProfile);
            }
          }
        } else {
          uploadedFileName = currentPhotoProfile;
        }

        const fileFullName: string =
          uploadedFileName !== ''
            ? Constants.FTP_ASSET_DOMAIN + 'travelers/' + uploadedFileName
            : '';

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
                image: dto.image ? fileFullName : traveler.image,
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

  async updatePassword(dto: UpdateUserPasswordDto, user: User) {
    try {
      const findUser = await this.prisma.user.findUnique({
        where: { id: user.id },
      });

      if (!user) {
        return serviceData(
          messages.eng.user['update-user-password-fail'],
          HttpStatus.BAD_REQUEST,
          { message: 'User not found' },
        );
      }

      if (dto.confirmNewPassword !== dto.newPassword) {
        return serviceData(
          messages.eng.user['update-user-password-fail'],
          HttpStatus.BAD_REQUEST,
          { message: 'Confirmation password does not matches' },
        );
      }

      const isOldPasswordMatches = await bcrypt.compare(
        dto.oldPassword,
        findUser.password,
      );

      if (!isOldPasswordMatches) {
        return serviceData(
          messages.eng.user['update-user-password-fail'],
          HttpStatus.BAD_REQUEST,
          { message: 'Your old password wrong!' },
        );
      }

      const encryptedPassword = await bcrypt.hash(
        dto.newPassword,
        ConfigEnum.PASSWORD_SALT,
      );

      const updateUserPassword = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          password: encryptedPassword,
          updatedAt: getUtcDateTime(),
        },
      });

      return serviceData(
        messages.eng.user['update-user-password-success'],
        HttpStatus.OK,
        updateUserPassword,
      );
    } catch (error) {
      return errorHandler(
        messages.eng.user['update-user-password-fail'],
        error,
      );
    }
  }

  async articlesStatistic(user: User) {
    try {
      const articles: any = await this.prisma.article.findMany({
        where: {
          userId: user.id,
          isDeleted: false,
          publishStatus: ArticleStatus.PUBLISHED,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      let totalViews = 0;
      let totalLikes = 0;
      let totalComments = 0;
      let totalBookmarks = 0;
      let totalEngagement = 0;

      let articlesReadsSummaryGroupByMonthYear: any = await this.prisma
        .$queryRaw`
        SELECT
          DATE_FORMAT(a.created_at, '%b %Y') as monthYear,
          SUM(a.views) as views,
          SUM(a.bookmarks) as bookmarks,
          SUM(a.likes) as likes,
          SUM(a.comments) as comments
        FROM bp_article_statistic a
        JOIN bp_article article ON article.id = a.article_id AND article.is_deleted = 0
        JOIN bp_user d ON d.id = article.user_id AND d.is_deleted = 0 
        WHERE d.id = ${user.id}
        GROUP BY monthYear
        ORDER BY monthYear DESC
      `;

      articlesReadsSummaryGroupByMonthYear =
        articlesReadsSummaryGroupByMonthYear.map((item) => {
          item.views = this.bigIntToInt(item.views);
          item.bookmarks = this.bigIntToInt(item.bookmarks);
          item.likes = this.bigIntToInt(item.likes);
          item.comments = this.bigIntToInt(item.comments);

          return item;
        });

      articlesReadsSummaryGroupByMonthYear.forEach((item: any) => {
        totalViews += item.views;
        totalLikes += item.likes;
        totalBookmarks += item.bookmarks;
        totalComments += item.comments;
      });

      // articles.forEach(async (article) => {
      //   article.readingTime = readingTime(article.content, {
      //     wordsPerMinute: ConfigEnum.WPM_READING_TIME,
      //   });

      //   totalViews += article.views;
      //   totalLikes += article.likes;
      //   totalComments += article.comments;
      //   totalBookmarks += article.bookmarks;

      //   totalEngagement =
      //     totalViews + totalLikes + totalComments + totalBookmarks;

      //   article.image =
      //     // this.config.get('APP_URL') +
      //     // AssetsDirEnum.ARTICLE_IMAGE +
      //     article.image;
      // });

      articles.map(async (article) => {
        article.readingTime = readingTime(article.content, {
          wordsPerMinute: ConfigEnum.WPM_READING_TIME,
        });

        article.totalViews = 0;
        article.totalLikes = 0;
        article.totalBookmarks = 0;
        article.totalComments = 0;
        article.TotalEngagement = 0;

        const statistic = await this.prisma.articleStatistic.findMany({
          where: { articleId: article.id },
        });

        statistic.forEach((stats) => {
          article.totalViews += stats?.views;
          article.totalLikes += stats?.likes;
          article.totalBookmarks += stats?.bookmarks;
          article.totalComments += stats?.comments;
          article.TotalEngagement =
            stats?.views + stats?.likes + stats?.bookmarks + stats?.comments;
        });
      });

      totalEngagement =
        totalViews + totalLikes + totalComments + totalBookmarks;

      return serviceData(
        messages.eng.user['get-user-statistic-success'],
        HttpStatus.OK,
        {
          articles,
          summary: {
            totalViews,
            totalLikes,
            totalComments,
            totalBookmarks,
            totalEngagement,
            articlesReadsSummaryGroupByMonthYear,
          },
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
        // this.config.get('APP_URL') +
        // AssetsDirEnum.ARTICLE_IMAGE +
        article.image;

      if (article.userId !== user.id) {
        return serviceData(
          messages.eng.user['get-user-statistic-fail'],
          HttpStatus.FORBIDDEN,
          null,
          { message: 'Unauthorized access to article' },
        );
      }

      // article.engagement =
      //   article.views + article.likes + article.bookmarks + article.comments;

      let articleReadsByGender: any = await this.prisma.$queryRaw`
        SELECT
          traveler.gender as gender,
          SUM(a.views) as pv
        FROM bp_article_statistic a
        JOIN bp_article article ON article.id = a.article_id AND article.is_deleted = 0
        JOIN bp_user user ON user.id = a.user_id AND user.is_deleted = 0 AND user.is_blocked = 0
        JOIN bp_traveler traveler ON traveler.user_id = user.id AND traveler.is_deleted = 0
        WHERE article.id = ${articleId}
        GROUP BY traveler.gender
      `;

      articleReadsByGender = articleReadsByGender.map((item) => {
        item.pv = this.bigIntToInt(item.pv);
        return item;
      });

      let articleReadsByCity: any = await this.prisma.$queryRaw`
        SELECT
          city.name as name,
          SUM(a.views) as pv
        FROM bp_article_statistic a
        JOIN bp_article article ON article.id = a.article_id AND article.is_deleted = 0
        JOIN bp_user user ON user.id = a.user_id AND user.is_deleted = 0 AND user.is_blocked = 0
        JOIN bp_traveler traveler ON traveler.user_id = user.id AND traveler.is_deleted = 0
        JOIN bp_city city ON city.id = traveler.city_id AND city.is_deleted = 0
        WHERE article.id = ${articleId}
        GROUP BY city.id
      `;

      articleReadsByCity = articleReadsByCity.map((item) => {
        item.pv = this.bigIntToInt(item.pv);
        return item;
      });

      let articleReadsByAge: any = await this.prisma.$queryRaw`
        SELECT
          CASE
            WHEN DATE_FORMAT(FROM_DAYS(DATEDIFF(NOW(),traveler.birth_date)), '%Y') + 0 BETWEEN 0 AND 17 THEN '0-17'
            WHEN DATE_FORMAT(FROM_DAYS(DATEDIFF(NOW(),traveler.birth_date)), '%Y') + 0 BETWEEN 18 AND 24 THEN '18-24'
            WHEN DATE_FORMAT(FROM_DAYS(DATEDIFF(NOW(),traveler.birth_date)), '%Y') + 0 BETWEEN 25 AND 34 THEN '25-34'
            WHEN DATE_FORMAT(FROM_DAYS(DATEDIFF(NOW(),traveler.birth_date)), '%Y') + 0 BETWEEN 35 AND 44 THEN '35-44'
            WHEN DATE_FORMAT(FROM_DAYS(DATEDIFF(NOW(),traveler.birth_date)), '%Y') + 0 BETWEEN 45 AND 54 THEN '45-54'
            WHEN DATE_FORMAT(FROM_DAYS(DATEDIFF(NOW(),traveler.birth_date)), '%Y') + 0 BETWEEN 55 AND 64 THEN '55-64'
            WHEN DATE_FORMAT(FROM_DAYS(DATEDIFF(NOW(),traveler.birth_date)), '%Y') + 0  >= 65 THEN '65+'
          END AS age,
          SUM(a.views) as pv
        FROM bp_article_statistic a
        JOIN bp_article article ON article.id = a.article_id AND article.is_deleted = 0
        JOIN bp_user user ON user.id = a.user_id AND user.is_deleted = 0 AND user.is_blocked = 0
        JOIN bp_traveler traveler ON traveler.user_id = user.id AND traveler.is_deleted = 0
        WHERE article.id = ${articleId}
        GROUP BY age
      `;

      articleReadsByAge = articleReadsByAge.map((item) => {
        item.pv = this.bigIntToInt(item.pv);
        return item;
      });

      let articleReadsSummaryGroupByMonthYear: any = await this.prisma
        .$queryRaw`
        SELECT
          DATE_FORMAT(a.created_at, '%b %Y') as monthYear,
          SUM(a.views) as views,
          SUM(a.bookmarks) as bookmarks,
          SUM(a.likes) as likes,
          SUM(a.comments) as comments
        FROM bp_article_statistic a
        WHERE a.article_id = ${articleId}
        GROUP BY monthYear
      `;

      articleReadsSummaryGroupByMonthYear =
        articleReadsSummaryGroupByMonthYear.map((item) => {
          item.views = this.bigIntToInt(item.views);
          item.bookmarks = this.bigIntToInt(item.bookmarks);
          item.likes = this.bigIntToInt(item.likes);
          item.comments = this.bigIntToInt(item.comments);

          return item;
        });

      let totalViews = 0;
      let totalLikes = 0;
      let totalBookmarks = 0;
      let totalComments = 0;

      article.summary = {
        articleReadsSummaryGroupByMonthYear,
        articleReadsByGender,
        articleReadsByCity,
        articleReadsByAge,
      };

      articleReadsSummaryGroupByMonthYear.forEach((item: any) => {
        totalViews += item.views;
        totalLikes += item.likes;
        totalBookmarks += item.bookmarks;
        totalComments += item.comments;
      });

      article.totalViews = totalViews;
      article.totalLikes = totalLikes;
      article.totalBookmarks = totalBookmarks;
      article.totalComments = totalComments;
      article.engagement =
        totalViews + totalLikes + totalBookmarks + totalComments;

      return serviceData(
        messages.eng.user['get-user-statistic-success'],
        HttpStatus.OK,
        { article },
      );
    } catch (error) {
      return errorHandler(messages.eng.user['get-user-statistic-fail'], error);
    }
  }

  async activityLogs(user: User, activityType: string) {
    try {
      const activityLogs = await this.bipiLog.activityLog.findMany({
        where: {
          userId: user.id,
          isDeleted: false,
          activity: activityType,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      activityLogs.forEach(async (activity: any) => {
        activity.relationPost = await this.prisma.article.findFirst({
          where: { id: activity.targetId },
        });

        const userFrom = await this.prisma.user.findFirst({
          where: { id: user.id, isDeleted: false },
          include: { traveler: true },
        });

        activity.userFrom = this.deletePasswordAndGenerateImageUrl(userFrom);

        // fetching article / news data when activity is not search
        if (
          activityType !== activityEnum.SEARCH.toLowerCase() &&
          activityType !== activityEnum.UPDATE_PROFILE.toLowerCase() &&
          activityType !== activityEnum.UPDATE_PROFILE_SETTING.toLowerCase() &&
          activityType !== activityEnum.UPDATE_PASSWORD.toLowerCase()
        ) {
          const postOwner = await this.prisma.user.findFirst({
            where: { id: activity.relationPost.userId, isDeleted: false },
            include: { traveler: true },
          });

          activity.relationPost.user =
            this.deletePasswordAndGenerateImageUrl(postOwner);
        }
      });

      return serviceData(
        messages.eng.user['get-user-activity-logs-success'],
        HttpStatus.OK,
        activityLogs,
      );
    } catch (error) {
      return errorHandler(
        messages.eng.user['get-user-activity-logs-fail'],
        error,
      );
    }
  }

  async followUser(user: User, dto: FollowUserDTO) {
    try {
      const { targetUserId } = dto;

      const createFollowData = await this.prisma.userFollows.create({
        data: {
          followerId: user.id,
          followedId: targetUserId,
          createdBy: user.id,
          createdAt: getUtcDateTime(),
          isDeleted: false,
        },
      });

      await this.prisma.traveler.update({
        where: { userId: user.id },
        data: {
          following: {
            increment: 1,
          },
        },
      });

      await this.prisma.traveler.update({
        where: { userId: targetUserId },
        data: {
          follower: {
            increment: 1,
          },
        },
      });

      return serviceData(
        messages.eng.user['follow-user-success'],
        HttpStatus.OK,
        createFollowData,
      );
    } catch (error) {
      return errorHandler(messages.eng.user['follow-user-failed'], error);
    }
  }

  async unfollowUser(user: User, dto: FollowUserDTO) {
    try {
      const { targetUserId } = dto;

      const check = await this.prisma.userFollows.findFirstOrThrow({
        where: { followerId: user.id, followedId: targetUserId },
      });

      const unfollow = await this.prisma.userFollows.delete({
        where: { id: check.id },
      });

      await this.prisma.traveler.update({
        where: { userId: user.id },
        data: {
          following: {
            decrement: 1,
          },
        },
      });

      await this.prisma.traveler.update({
        where: { userId: targetUserId },
        data: {
          follower: {
            decrement: 1,
          },
        },
      });

      return serviceData(
        messages.eng.user['unfollow-user-success'],
        HttpStatus.OK,
        unfollow,
      );
    } catch (error) {
      return errorHandler(messages.eng.user['unfollow-user-failed'], error);
    }
  }

  async findFollowsUser(user: User) {
    try {
      const userId = user.id;
      // Ambil data followers (pengguna yang mengikuti userId)
      const followers = await this.prisma.userFollows.findMany({
        where: { followedId: userId, isDeleted: false },
        include: {
          userFollowed: {
            select: {
              id: true,
              username: true,
              traveler: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      });

      // Hitung total followers
      const totalFollowers = await this.prisma.userFollows.count({
        where: { followedId: userId, isDeleted: false },
      });

      // Ambil data following (pengguna yang diikuti oleh userId)
      const following = await this.prisma.userFollows.findMany({
        where: { followerId: userId, isDeleted: false },
        include: {
          userFollower: {
            select: {
              id: true,
              username: true,
              traveler: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      });

      // Hitung total following
      const totalFollowing = await this.prisma.userFollows.count({
        where: { followerId: userId, isDeleted: false },
      });

      const data = {
        followers,
        totalFollowers,
        following,
        totalFollowing,
      };

      return serviceData(
        messages.eng.user['get-follows-success'],
        HttpStatus.OK,
        data,
      );
    } catch (error) {
      throw error;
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

  bigIntToInt(number) {
    return parseFloat(number.toString());
  }

  deletePasswordAndGenerateImageUrl(user) {
    delete user.password;
    delete user.tokenResetPassword;
    delete user.tokenFcm;

    if (user.traveler?.image && !user.traveler?.image.startsWith('http')) {
      user.traveler.image =
        // this.config.get('APP_URL') +
        // AssetsDirEnum.TRAVELER_IMAGE +
        user.traveler.image;
    }

    return user;
  }
}
