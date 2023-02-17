import { Injectable, HttpStatus } from '@nestjs/common';
import { Article, User } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from 'src/notifications/notifications.service';
import { FileHandlerService } from 'src/file-hander/file-handler.service';
import { CreateArticleDto, ReadArticleDto } from './dto';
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

        const province = await tx.province.upsert({
          where: {
            name: dto.province,
          },
          update: {},
          create: {
            name: dto.province,
            createdBy: user.id,
            country: { connect: { id: country.id } },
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
            province: { connect: { id: province.id } },
            city: {
              connectOrCreate: {
                where: { name: dto.city },
                create: {
                  name: dto.city,
                  province: { connect: { id: province.id } },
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
                  publishStatus: ArticleStatus.DRAFT,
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
                  province: { connect: { name: dto.province } },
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

  async checkSlug(slug: string) {
    try {
      const article = await this.prisma.article.findUnique({
        where: { slug },
      });

      const response = {
        message: article ? 'Slug already exists' : 'Slug is available',
        status: article ? false : true,
      };

      return serviceData(
        messages.eng.article['check-slug-success'],
        HttpStatus.OK,
        response,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['check-slug-fail'], error);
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
          publishStatus: ArticleStatus.PUBLISHED,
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

      if (query.random == 'true') {
        articles.sort(() => Math.random() - Math.random());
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
          country: { select: { id: true, name: true } },
          province: { select: { id: true, name: true } },
          city: { select: { id: true, name: true } },
          tags: { select: { id: true, name: true } },
          category: { select: { id: true, name: true } },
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

        subArticle.image =
          this.config.get('APP_URL') +
          AssetsDirEnum.ARTICLE_IMAGE +
          subArticle.image;
      });

      article.articleGallery.forEach((gallery) => {
        gallery.image =
          this.config.get('APP_URL') +
          AssetsDirEnum.ARTICLE_IMAGE +
          gallery.image;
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

  async readArticle(id: string, dto: ReadArticleDto) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        await tx.article.update({
          where: { id },
          data: { views: { increment: 1 } },
        });

        if (dto.userId) {
          await tx.articleRead.create({
            data: {
              articleId: id,
              userId: dto.userId,
              createdAt: getUtcDateTime(),
            },
          });
        }

        return serviceData(
          messages.eng.article['read-article-success'],
          HttpStatus.OK,
        );
      });
    } catch (error) {
      return errorHandler(messages.eng.article['read-article-fail'], error);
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

        const province = await tx.province.upsert({
          where: {
            name: dto.province,
          },
          update: {},
          create: {
            name: dto.province,
            country: { connect: { id: country.id } },
            createdBy: user.id,
            createdAt: getUtcDateTime(),
            updatedAt: getUtcDateTime(),
          },
        });

        const updatedArticle: any = await tx.article.update({
          where: { id },
          data: {
            title: dto.title,
            ...(dto.slug !== article.slug && { slug: dto.slug }),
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
            province: {
              connect: { id: province.id },
            },
            city: {
              connectOrCreate: {
                where: { name: dto.city },
                create: {
                  name: dto.city,
                  province: {
                    connect: { id: province.id },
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
                  province: { connect: { id: province.id } },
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

      if (query.random == 'true') {
        tags.sort(() => Math.random() - Math.random());
      }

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

  async getProvinces(query) {
    try {
      const country = query?.country;
      const provinces = await this.prisma.province.findMany({
        where: {
          isDeleted: false,
          ...(country && { country: { name: country } }),
        },
        orderBy: { name: 'asc' },
        take: parseInt(query.limit),
      });

      return serviceData(
        messages.eng.article['get-provinces-success'],
        HttpStatus.OK,
        provinces,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['get-provinces-success'], error);
    }
  }

  async getCities(query) {
    try {
      const province = query?.province;
      const cities = await this.prisma.city.findMany({
        where: {
          isDeleted: false,
          ...(province && { province: { name: province } }),
        },
        orderBy: { name: 'asc' },
        take: parseInt(query.limit),
        include: {
          province: { select: { name: true } },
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
            article.id,
            {
              subject: `liked your post`,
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

      const articles: any = likedArticles.map(
        (likedArticle) => likedArticle.article,
      );

      articles.forEach((article) => {
        delete article.user.password;
        delete article.user.tokenResetPassword;
        delete article.user.tokenFcm;

        article.readingTime = readingTime(article.content, {
          wordsPerMinute: ConfigEnum.WPM_READING_TIME,
        });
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

      const articles: any = bookmarkedArticle.map(
        (likedArticle) => likedArticle.article,
      );

      articles.forEach((article) => {
        delete article.user.password;
        delete article.user.tokenResetPassword;
        delete article.user.tokenFcm;

        article.readingTime = readingTime(article.content, {
          wordsPerMinute: ConfigEnum.WPM_READING_TIME,
        });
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
}
