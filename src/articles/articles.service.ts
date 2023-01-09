import { Injectable, HttpStatus } from '@nestjs/common';
import { Article, ArticleComment, User } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from 'src/notifications/notifications.service';
import { FileHandlerService } from 'src/file-hander/file-handler.service';
import { CommentArticleDto, CreateArticleDto, UpdateArticleDto } from './dto';
import {
  NotificationType,
  ConfigEnum,
  ArticleStatus,
  AssetsDirEnum,
} from 'src/common/enum';
import {
  getUtcDateTime,
  errorHandler,
  serviceData,
  readingTime,
} from 'src/common/utils';

import * as messages from 'src/common/messages.json';

@Injectable()
export class ArticlesService {
  constructor(
    private prisma: PrismaService,
    private fileHandler: FileHandlerService,
    private notificationService: NotificationsService,
    private config: ConfigService,
  ) {}
  async create(dto: CreateArticleDto, user: User) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const imagePath: string = AssetsDirEnum.ARTICLE_IMAGE;

        const uploadedFileName: string = this.fileHandler.handleAssetUpload(
          dto.image.base64,
          imagePath,
          dto.image.filename,
        );

        const country = await tx.country.upsert({
          where: {
            name: dto.country,
          },
          update: {},
          create: {
            name: dto.country,
            createdBy: user.id,
            createdAt: getUtcDateTime(),
            updatedAt: getUtcDateTime(),
          },
        });

        const mainArticle: any = await tx.article.create({
          data: {
            title: dto.title,
            content: dto.content,
            slug: dto.slug,
            image: uploadedFileName,
            imageCaption: dto.image.imageCaption,
            publishStatus: dto.publishStatus,
            isSubArticle: false,
            createdBy: user.id,
            createdAt: getUtcDateTime(),
            updatedAt: getUtcDateTime(),
            tags: {
              connectOrCreate: dto.tags.map((tag) => ({
                where: { name: tag },
                create: {
                  name: tag,
                  createdBy: user.id,
                  createdAt: getUtcDateTime(),
                  updatedAt: getUtcDateTime(),
                },
              })),
            },
            user: { connect: { id: user.id } },
            country: { connect: { id: country.id } },
            city: {
              connectOrCreate: {
                where: { name: dto.city },
                create: {
                  name: dto.city,
                  country: { connect: { id: country.id } },
                  createdBy: user.id,
                  createdAt: getUtcDateTime(),
                  updatedAt: getUtcDateTime(),
                },
              },
            },
            category: { connect: { name: dto.category } },
          },
          include: {
            country: { select: { name: true } },
            tags: { select: { name: true } },
          },
        });

        if (dto.subArticles) {
          const subArticles: Article[] = await Promise.all(
            dto.subArticles.map(async (subArticleDto) => {
              const subArticleImage = this.fileHandler.handleAssetUpload(
                subArticleDto.image.base64,
                imagePath,
                subArticleDto.image.filename,
              );

              return await tx.article.create({
                data: {
                  title: subArticleDto.title,
                  content: '',
                  description: subArticleDto.description,
                  slug: subArticleDto.slug,
                  image: subArticleImage,
                  imageCaption: subArticleDto.image.imageCaption,
                  publishStatus: dto.publishStatus,
                  isSubArticle: true,
                  mainArticleId: mainArticle.id,
                  createdBy: user.id,
                  createdAt: getUtcDateTime(),
                  updatedAt: getUtcDateTime(),
                  tags: {
                    connect: dto.tags.map((tag) => ({
                      name: tag,
                    })),
                  },
                  user: { connect: { id: user.id } },
                  country: { connect: { id: country.id } },
                  city: { connect: { name: dto.city } },
                  category: { connect: { name: dto.category } },
                },
                include: {
                  country: { select: { name: true } },
                  tags: { select: { name: true } },
                },
              });
            }),
          );

          mainArticle.subArticles = subArticles;
        }

        if (dto.gallery) {
          const galleryImages = await Promise.all(
            dto.gallery.map(async (galleryImage) => {
              const galleryImageName = this.fileHandler.handleAssetUpload(
                galleryImage.base64,
                imagePath,
                galleryImage.filename,
              );

              return await tx.articleGallery.create({
                data: {
                  image: galleryImageName,
                  imageCaption: galleryImage.imageCaption,
                  article: { connect: { id: mainArticle.id } },
                  createdBy: user.id,
                  createdAt: getUtcDateTime(),
                  updatedAt: getUtcDateTime(),
                },
              });
            }),
          );

          mainArticle.gallery = galleryImages;
        }

        return serviceData(
          messages.eng.article['create-article-success'],
          HttpStatus.CREATED,
          mainArticle,
        );
      });
    } catch (error) {
      return errorHandler(messages.eng.article['create-article-fail'], error);
    }
  }

  async findAll(query) {
    try {
      if (query.createdByUser && query.createdByGroup) {
        return serviceData('Bad request', HttpStatus.BAD_REQUEST, null, {
          message:
            'query createdByUser and createdByGroup cannot be filled at the same time',
        });
      }

      let articles: any = await this.prisma.article.findMany({
        where: {
          isDeleted: false,
          ...(query.search && {
            OR: [
              { title: { contains: query.search } },
              { category: { name: { contains: query.search } } },
              { country: { name: { contains: query.search } } },
              { city: { name: { contains: query.search } } },
            ],
          }),
          ...(query.createdByUser && {
            user: { username: query.createdByUser },
          }),
          ...(query.createdByGroup === 'admin'
            ? { user: { isAdmin: true } }
            : { user: { isTraveler: true } }),
          ...(query.publisStatus
            ? { publishStatus: query.publisStatus }
            : { publishStatus: ArticleStatus.PUBLISHED }),
          ...(query.category && { category: { name: query.category } }),
          ...(query.tag && { tags: { some: { name: query.tag } } }),
          ...(query.country && { country: { name: query.country } }),
          ...(query.city && { city: { name: query.city } }),
        },
        include: {
          country: { select: { name: true } },
          city: { select: { name: true } },
          tags: { select: { name: true } },
          category: { select: { name: true } },
          user: {
            include: {
              traveler: {
                select: { name: true, image: true },
              },
            },
          },
        },
        orderBy: {
          ...(query.orderBy
            ? { [query.orderBy]: query.order }
            : { createdAt: 'desc' }),
        },
        skip: parseInt(query.page)
          ? (parseInt(query.page) - 1) * parseInt(query.limit)
          : 0,
        take: parseInt(query.limit),
      });

      // if query.createdByUser is not empty then filter articles.user only == query.createdByUser
      if (query.createdByUser) {
        articles = articles.filter(
          (article) => article.user.username === query.createdByUser,
        );
      }

      articles.forEach((article) => {
        delete article.user.password;
        delete article.user.tokenResetPassword;
        delete article.user.tokenFcm;

        article.readingTime = readingTime(article.content, {
          wordsPerMinute: ConfigEnum.WPM_READING_TIME,
        });

        article.image =
          this.config.get('APP_URL') +
          AssetsDirEnum.ARTICLE_IMAGE +
          article.image;

        if (
          article.user.traveler?.image &&
          !article.user.traveler?.image.startsWith('http')
        ) {
          article.user.traveler.image =
            this.config.get('APP_URL') +
            AssetsDirEnum.TRAVELER_IMAGE +
            article.user.traveler.image;
        }
      });

      return serviceData(
        messages.eng.article['get-articles-success'],
        HttpStatus.OK,
        articles,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['get-articles-fail'], error);
    }
  }

  async findOne(id: string) {
    try {
      const article = await this.prisma.article.findFirstOrThrow({
        where: { id, isDeleted: false },
        include: {
          country: { select: { name: true } },
          city: { select: { name: true } },
          tags: { select: { name: true } },
          category: { select: { name: true } },
          articleBookmarks: { select: { id: true } },
          articleFavorites: { select: { id: true } },
          articleGallery: { where: { isDeleted: false } },
          user: {
            include: {
              traveler: true,
            },
          },
        },
      });

      if (article.isSubArticle === true) {
        const mainArticle = await this.prisma.article.findFirstOrThrow({
          where: { id: article.mainArticleId, isDeleted: false },
          select: { id: true, title: true },
        });

        article['mainArticle'] = mainArticle;
      }

      const subArticles: any = await this.prisma.article.findMany({
        where: {
          isDeleted: false,
          mainArticleId: article.id,
        },
      });

      subArticles.forEach((subArticle) => {
        subArticle.readingTime = readingTime(subArticle.content, {
          wordsPerMinute: ConfigEnum.WPM_READING_TIME,
        });

        subArticle.image = this.config.get('APP_URL') + subArticle.image;
      });

      await this.prisma.article.update({
        where: { id },
        data: { views: { increment: 1 } },
      });

      article.image =
        this.config.get('APP_URL') +
        AssetsDirEnum.ARTICLE_IMAGE +
        article.image;

      if (
        article.user.traveler?.image &&
        !article.user.traveler?.image.startsWith('http')
      ) {
        article.user.traveler.image =
          this.config.get('APP_URL') +
          AssetsDirEnum.TRAVELER_IMAGE +
          article.user.traveler.image;
      }

      delete article.user.password;
      delete article.user.tokenResetPassword;
      delete article.user.tokenFcm;

      const transformedArticle = {
        ...article,
        readingTime: readingTime(article.content, {
          wordsPerMinute: ConfigEnum.WPM_READING_TIME,
        }),
        subArticles,
      };

      return serviceData(
        messages.eng.article['get-article-success'],
        HttpStatus.OK,
        transformedArticle,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['get-article-fail'], error);
    }
  }

  async getCommentsArticle(articleId: string) {
    try {
      const comments: any = await this.prisma.articleComment.findMany({
        where: {
          isDeleted: false,
          articleId,
        },
        include: {
          user: {
            include: { traveler: true },
          },
        },
      });

      comments.foreach((comment) => {
        delete comment.user.password;
        delete comment.user.tokenResetPassword;
        delete comment.user.tokenFcm;

        if (
          comment.user.traveler?.image &&
          !comment.user.traveler?.image.startsWith('http')
        ) {
          comment.user.traveler.image =
            this.config.get('APP_URL') +
            AssetsDirEnum.TRAVELER_IMAGE +
            comment.user.traveler.image;
        }
      });

      const parentComments = comments.filter(
        (comment) => !comment.isSubComment,
      );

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

      return serviceData(
        messages.eng.article['get-comments-success'],
        HttpStatus.OK,
        transformedComments,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['get-comments-fail'], error);
    }
  }

  async update(id: string, dto: CreateArticleDto, user: User) {
    const imagePath: string = AssetsDirEnum.ARTICLE_IMAGE;
    let uploadedFileName: string;

    try {
      return await this.prisma.$transaction(async (tx) => {
        const article = await tx.article.findFirstOrThrow({
          where: { id, isDeleted: false },
          include: {
            tags: {
              select: { id: true },
            },
          },
        });

        await tx.article.update({
          where: { id },
          data: {
            tags: { disconnect: article.tags.map((tag) => ({ id: tag.id })) },
          },
        });

        if (dto.image) {
          this.fileHandler.deleteAssetFile(imagePath + article.image);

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
            createdBy: user.id,
            createdAt: getUtcDateTime(),
            updatedAt: getUtcDateTime(),
          },
        });

        const updatedArticle: any = await tx.article.update({
          where: { id },
          data: {
            title: dto.title,
            slug: dto.slug,
            description: dto.description,
            content: dto.content,
            image: dto.image ? uploadedFileName : article.image,
            imageCaption: dto.image
              ? dto.image.imageCaption
              : article.imageCaption,
            publishStatus: dto.publishStatus,
            updatedBy: user.id,
            updatedAt: getUtcDateTime(),
            tags: {
              connectOrCreate: dto.tags.map((tag) => ({
                where: { name: tag },
                create: {
                  name: tag,
                  createdBy: user.id,
                  createdAt: getUtcDateTime(),
                  updatedAt: getUtcDateTime(),
                },
              })),
            },
            user: {
              connect: { id: user.id },
            },
            country: {
              connect: { id: country.id },
            },
            city: {
              connectOrCreate: {
                where: { name: dto.city },
                create: {
                  name: dto.city,
                  country: {
                    connect: { id: country.id },
                  },
                  createdBy: user.id,
                  createdAt: getUtcDateTime(),
                  updatedAt: getUtcDateTime(),
                },
              },
            },
          },
          include: {
            country: {
              select: { name: true },
            },
            tags: {
              select: { name: true },
            },
          },
        });

        if (dto.subArticles) {
          let subArticles = await tx.article.findMany({
            where: { mainArticleId: id },
          });

          subArticles.forEach((subArticle) => {
            this.fileHandler.deleteAssetFile(imagePath + subArticle.image);
          });

          await tx.article.deleteMany({
            where: { mainArticleId: id },
          });

          subArticles = await Promise.all(
            dto.subArticles.map(async (subArticleDto) => {
              const subArticleImage = this.fileHandler.handleAssetUpload(
                subArticleDto.image.base64,
                imagePath,
                subArticleDto.image.filename,
              );

              return await tx.article.create({
                data: {
                  title: subArticleDto.title,
                  content: '',
                  description: subArticleDto.description,
                  slug: subArticleDto.slug,
                  image: subArticleImage,
                  imageCaption: subArticleDto.image.imageCaption,
                  publishStatus: dto.publishStatus,
                  isSubArticle: true,
                  mainArticleId: updatedArticle.id,
                  createdBy: user.id,
                  createdAt: getUtcDateTime(),
                  updatedAt: getUtcDateTime(),
                  tags: {
                    connect: dto.tags.map((tag) => ({
                      name: tag,
                    })),
                  },
                  user: { connect: { id: user.id } },
                  country: { connect: { id: country.id } },
                  city: { connect: { name: dto.city } },
                  category: { connect: { name: dto.category } },
                },
                include: {
                  country: { select: { name: true } },
                  tags: { select: { name: true } },
                },
              });
            }),
          );

          updatedArticle.subArticles = subArticles;
        }

        if (dto.gallery) {
          const gallery = await tx.articleGallery.findMany({
            where: { articleId: id },
          });

          gallery.forEach((image) => {
            this.fileHandler.deleteAssetFile(imagePath + image.image);
          });

          await tx.articleGallery.deleteMany({
            where: { articleId: id },
          });

          const galleryImages = await Promise.all(
            dto.gallery.map(async (galleryImage) => {
              const galleryImageName = this.fileHandler.handleAssetUpload(
                galleryImage.base64,
                imagePath,
                galleryImage.filename,
              );

              return await tx.articleGallery.create({
                data: {
                  image: galleryImageName,
                  imageCaption: galleryImage.imageCaption,
                  article: { connect: { id: updatedArticle.id } },
                  createdBy: user.id,
                  createdAt: getUtcDateTime(),
                  updatedAt: getUtcDateTime(),
                },
              });
            }),
          );

          updatedArticle.gallery = galleryImages;
        }

        return serviceData(
          'Update Article Success',
          HttpStatus.OK,
          updatedArticle,
        );
      });
    } catch (error) {
      return errorHandler('Update Article Failed', error);
    }
  }

  async remove(id: string, user: User) {
    const imagePath: string = AssetsDirEnum.ARTICLE_IMAGE;

    try {
      const article: any = await this.prisma.article.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: getUtcDateTime(),
          deletedBy: user.id,
          articleGallery: {
            updateMany: {
              where: { articleId: id },
              data: {
                isDeleted: true,
                deletedAt: getUtcDateTime(),
                deletedBy: user.id,
              },
            },
          },
        },
        include: {
          articleGallery: true,
        },
      });

      this.fileHandler.moveAssetFile(imagePath, article.image, true);

      article.articleGallery.forEach((gallery) => {
        this.fileHandler.moveAssetFile(imagePath, gallery.image, true);
      });

      const subArticles = await this.prisma.article.findMany({
        where: { mainArticleId: id },
      });

      subArticles.forEach((subArticle) => {
        this.fileHandler.moveAssetFile(imagePath, subArticle.image, true);
      });

      await this.prisma.article.updateMany({
        where: { mainArticleId: id },
        data: {
          isDeleted: true,
          deletedAt: getUtcDateTime(),
          deletedBy: user.id,
        },
      });

      return serviceData(
        messages.eng.article['delete-article-success'],
        HttpStatus.OK,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['delete-article-fail'], error);
    }
  }

  async getCategories(query) {
    try {
      const categories = await this.prisma.category.findMany({
        where: {
          isDeleted: false,
          NOT: { name: 'news' },
          ...(query.country && {
            categoryCountryImages: {
              some: { country: { name: query.country } },
            },
          }),
        },
        include: {
          categoryCountryImages: {
            include: { country: { select: { name: true } } },
          },
        },
        orderBy: { order: 'asc' },
        take: parseInt(query.limit),
      });

      // if query.country is not empty then filter only categories.categoryCountryImages.country.name == query.country
      if (query.country) {
        categories.forEach((category) => {
          category.categoryCountryImages =
            category.categoryCountryImages.filter(
              (categoryCountryImage) =>
                categoryCountryImage.country.name == query.country,
            );

          category.categoryCountryImages.forEach((categoryCountryImage) => {
            categoryCountryImage.image =
              this.config.get('APP_URL') +
              AssetsDirEnum.CATEGORY_IMAGE +
              categoryCountryImage.image;
          });
        });
      }

      return serviceData(
        messages.eng.article['get-categories-success'],
        HttpStatus.OK,
        categories,
      );
    } catch (error) {
      return errorHandler(
        messages.eng.article['get-categories-success'],
        error,
      );
    }
  }

  async getTags(query) {
    try {
      const tags = await this.prisma.tag.findMany({
        where: {
          isDeleted: false,
          ...(query.search && { name: { contains: query.search } }),
        },
        orderBy: { name: 'asc' },
        take: parseInt(query.limit),
      });

      return serviceData(
        messages.eng.article['get-tags-success'],
        HttpStatus.OK,
        tags,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['get-tags-success'], error);
    }
  }

  async getCountries(query) {
    try {
      const countries = await this.prisma.country.findMany({
        where: { isDeleted: false },
        orderBy: { name: 'asc' },
        take: parseInt(query.limit),
      });

      return serviceData(
        messages.eng.article['get-countries-success'],
        HttpStatus.OK,
        countries,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['get-countries-success'], error);
    }
  }

  async getCities(query) {
    try {
      const country = query.country;
      const cities = await this.prisma.city.findMany({
        where: {
          isDeleted: false,
          ...(country && { country: { name: country } }),
        },
        orderBy: { name: 'asc' },
        take: parseInt(query.limit),
        include: {
          country: { select: { name: true } },
        },
      });

      return serviceData(
        messages.eng.article['get-cities-success'],
        HttpStatus.OK,
        cities,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['get-cities-fail'], error);
    }
  }

  async likeArticle(id: string, user: User) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const article = await tx.article.findFirstOrThrow({
          where: { id, isDeleted: false },
          include: {
            user: {
              select: { id: true },
            },
          },
        });

        const isLiked = await tx.articleFavorite.findFirst({
          where: { articleId: id, userId: user.id },
        });

        if (isLiked) {
          await tx.articleFavorite.delete({
            where: { id: isLiked.id },
          });

          await tx.article.update({
            where: { id: article.id },
            data: {
              likes: {
                decrement: 1,
              },
            },
          });

          return serviceData(
            messages.eng.article['article-already-liked'],
            HttpStatus.OK,
          );
        }

        await tx.articleFavorite.create({
          data: {
            article: {
              connect: { id },
            },
            user: {
              connect: { id: user.id },
            },
            createdAt: getUtcDateTime(),
            createdBy: user.id,
          },
        });

        await tx.article.update({
          where: { id: article.id },
          data: {
            likes: {
              increment: 1,
            },
          },
        });

        if (article.user.id !== user.id) {
          await this.notificationService.createNotification(
            user.id,
            article.user.id,
            {
              subject: `${user.username} liked your post`,
              description: article.title,
              type: NotificationType.LIKE,
            },
          );
        }

        return serviceData(
          messages.eng.article['like-article-success'],
          HttpStatus.OK,
        );
      });
    } catch (error) {
      return errorHandler(messages.eng.article['like-article-fail'], error);
    }
  }

  async getLikedArticles(query, user: User) {
    try {
      const likedArticles = await this.prisma.articleFavorite.findMany({
        where: {
          userId: user.id,
          article: { isDeleted: false },
        },
        include: {
          article: {
            include: {
              user: {
                include: {
                  traveler: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: parseInt(query.limit),
      });

      const articles = likedArticles.map(
        (likedArticle) => likedArticle.article,
      );

      articles.forEach((article) => {
        delete article.user.password;
        delete article.user.tokenResetPassword;
        delete article.user.tokenFcm;
      });

      return serviceData(
        messages.eng.article['get-articles-success'],
        HttpStatus.OK,
        articles,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['get-articles-fail'], error);
    }
  }

  async bookmarkArticle(id: string, user: User) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const article: Article = await tx.article.findFirstOrThrow({
          where: { id, isDeleted: false },
          include: {
            user: {
              select: { id: true },
            },
          },
        });

        const isBookmarked = await tx.articleBookmark.findFirst({
          where: { articleId: id, userId: user.id },
        });

        if (isBookmarked) {
          await tx.articleBookmark.delete({
            where: { id: isBookmarked.id },
          });

          await tx.article.update({
            where: { id: article.id },
            data: {
              bookmarks: {
                decrement: 1,
              },
            },
          });

          return serviceData(
            messages.eng.article['article-already-bookmarked'],
            HttpStatus.OK,
          );
        }

        await tx.articleBookmark.create({
          data: {
            article: {
              connect: { id },
            },
            user: {
              connect: { id: user.id },
            },
            createdAt: getUtcDateTime(),
            createdBy: user.id,
          },
        });

        await tx.article.update({
          where: { id: article.id },
          data: {
            bookmarks: {
              increment: 1,
            },
          },
        });

        return serviceData(
          messages.eng.article['bookmark-article-success'],
          HttpStatus.OK,
        );
      });
    } catch (error) {
      return errorHandler(messages.eng.article['bookmark-article-fail'], error);
    }
  }

  async getBookmarkedArticles(query, user: User) {
    try {
      const bookmarkedArticle = await this.prisma.articleBookmark.findMany({
        where: {
          userId: user.id,
          article: { isDeleted: false },
        },
        include: {
          article: {
            include: {
              user: {
                include: {
                  traveler: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: parseInt(query.limit),
      });

      const articles = bookmarkedArticle.map(
        (likedArticle) => likedArticle.article,
      );

      articles.forEach((article) => {
        delete article.user.password;
        delete article.user.tokenResetPassword;
        delete article.user.tokenFcm;
      });

      return serviceData(
        messages.eng.article['get-articles-success'],
        HttpStatus.OK,
        articles,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['get-articles-fail'], error);
    }
  }

  async commentArticle(articleId: string, user: User, dto: CommentArticleDto) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const article = await tx.article.findFirstOrThrow({
          where: { id: articleId, isDeleted: false },
          include: {
            user: {
              select: { id: true },
            },
          },
        });

        const comment: ArticleComment = await tx.articleComment.create({
          data: {
            article: {
              connect: { id: articleId },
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
            {
              subject: `${user.username} replied to your comment on ${article.title}`,
              description: dto.comment,
              type: NotificationType.COMMENT,
            },
          );
        }

        await tx.article.update({
          where: { id: articleId },
          data: {
            comments: {
              increment: 1,
            },
          },
        });

        if (user.id !== article.user.id) {
          await this.notificationService.createNotification(
            user.id,
            article.user.id,
            {
              subject: `${user.username} Commented on your post`,
              description: dto.comment,
              type: NotificationType.COMMENT,
            },
          );
        }

        return serviceData(
          messages.eng.article['create-comment-success'],
          HttpStatus.OK,
          comment,
        );
      });
    } catch (error) {
      return errorHandler(messages.eng.article['create-comment-fail'], error);
    }
  }

  async updateComment(commentId: string, dto: CommentArticleDto, user: User) {
    try {
      await this.prisma.articleComment.findFirstOrThrow({
        where: { id: commentId },
      });

      const comment = await this.prisma.articleComment.update({
        where: { id: commentId },
        data: {
          comment: dto.comment,
          updatedAt: getUtcDateTime(),
          updatedBy: user.id,
        },
      });

      return serviceData(
        messages.eng.article['update-comment-success'],
        HttpStatus.OK,
        comment,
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

          return serviceData(
            messages.eng.article['comment-already-liked'],
            HttpStatus.OK,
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
            {
              subject: `${user.username} Liked your comment on ${articleComment.article.title}`,
              description: articleComment.comment,
              type: NotificationType.COMMENT,
            },
          );
        }

        return serviceData(
          messages.eng.article['like-comment-success'],
          HttpStatus.OK,
        );
      });
    } catch (error) {
      return errorHandler(messages.eng.article['like-comment-fail'], error);
    }
  }

  async deleteComment(commentId: string, user: User) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const comment = await tx.articleComment.findFirstOrThrow({
          where: { id: commentId },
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

        const subComments = await tx.articleComment.updateMany({
          where: { mainCommentId: commentId },
          data: {
            deletedAt: getUtcDateTime(),
            isDeleted: true,
            updatedAt: getUtcDateTime(),
            updatedBy: user.id,
          },
        });

        await tx.article.update({
          where: { id: comment.articleId },
          data: {
            comments: {
              decrement: 1 - subComments.count,
            },
          },
        });

        return serviceData(
          messages.eng.article['delete-comment-success'],
          HttpStatus.OK,
        );
      });
    } catch (error) {
      return errorHandler(messages.eng.article['delete-comment-fail'], error);
    }
  }
}
