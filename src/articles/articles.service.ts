import { Injectable, HttpStatus, Inject } from '@nestjs/common';
import { Article, PrismaClient, Tag, User } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

// import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from 'src/notifications/notifications.service';
import { FileHandlerService } from 'src/file-hander/file-handler.service';
import { CreateArticleDto } from './dto';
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
import { Constants, getFileName } from 'src/common/utils';

@Injectable()
export class ArticlesService {
  constructor(
    // private prisma: PrismaService,
    @Inject('bipi') private readonly prisma: PrismaClient,
    private fileHandler: FileHandlerService,
    private notificationService: NotificationsService,
    private config: ConfigService,
  ) {}

  async create(dto: CreateArticleDto, user: User) {
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const isSlugUsed = await tx.article.findUnique({
            where: { slug: dto.slug },
          });

          if (isSlugUsed) {
            return serviceData(
              messages.eng.article['create-article-fail'],
              HttpStatus.BAD_REQUEST,
              { message: 'Slug is already used' },
            );
          }

          const imagePath: string = AssetsDirEnum.ARTICLE_IMAGE;
          const remotePath: string = AssetsDirEnum.ARTICLE_IMAGE_FTP;
          let fileFullName: string;

          // eslint-disable-next-line prefer-const
          let fileFullNameThumbnail: string | null = null;

          const uploadedFileName: string = this.fileHandler.handleAssetUpload(
            dto.image.base64,
            imagePath,
            dto.image.filename,
          );

          const resultUploadFtp: any = await this.fileHandler.uploadAssetFTP(
            uploadedFileName,
            imagePath,
            remotePath,
          );

          // const uploadedFileNameThumbnail: string =
          //   this.fileHandler.handleAssetUpload(
          //     dto.imageThumbnail.base64,
          //     imagePath,
          //     dto.imageThumbnail.filename,
          //     true,
          //   );

          // const resultUploadThumbnailFtp: any =
          //   await this.fileHandler.uploadAssetFTP(
          //     uploadedFileNameThumbnail,
          //     imagePath,
          //     remotePath + 'compressed/',
          //   );

          if (resultUploadFtp.success) {
            fileFullName =
              Constants.FTP_ASSET_DOMAIN + 'articles/' + uploadedFileName;

            // if (resultUploadThumbnailFtp.success) {
            //   fileFullNameThumbnail =
            //     Constants.FTP_ASSET_DOMAIN +
            //     'articles/compressed/' +
            //     uploadedFileNameThumbnail;
            // } else {
            //   fileFullNameThumbnail = '';
            // }
          } else {
            fileFullName = '';
          }

          this.fileHandler.deleteAssetFile(imagePath + uploadedFileName);
          // this.fileHandler.deleteAssetFile(
          //   imagePath + uploadedFileNameThumbnail,
          // );

          const article: any = await tx.article.create({
            data: {
              title: dto.title,
              content: dto.content,
              slug: dto.slug,
              image: fileFullName,
              imageCaption: dto.image.imageCaption,
              thumbnail: fileFullNameThumbnail,
              publishStatus: dto.publishStatus,
              isSubArticle: dto.isSubArticle,
              mainArticleId: null,
              ...(dto.hasMap && { hasMap: dto.hasMap }),
              ...(dto.placeName && { placeName: dto.placeName }),
              ...(dto.placeAddress && { placeAddress: dto.placeAddress }),
              ...(dto.placeLatitude && { placeLatitude: dto.placeLatitude }),
              ...(dto.placeLongitude && { placeLongitude: dto.placeLongitude }),
              ...(dto.SEOKeyword && { SEOKeyword: dto.SEOKeyword }),
              ...(dto.SEODescription && {
                SEODescription: dto.SEODescription,
              }),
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
              ...(dto.countryId && {
                country: { connect: { id: dto.countryId } },
              }),
              ...(dto.cityId && {
                city: { connect: { id: dto.cityId } },
              }),
              ...(dto.category && {
                category: { connect: { name: dto.category } },
              }),
              isCover: dto.image.isCover,
            },
            include: {
              country: { select: { name: true } },
              tags: { select: { name: true } },
            },
          });

          if (dto.subArticles) {
            const subArticles = await Promise.all(
              dto.subArticles.map(async (subArticle) => {
                return await tx.article.update({
                  where: { id: subArticle.id },
                  data: {
                    mainArticleId: article.id,
                    description: subArticle.description,
                    updatedAt: getUtcDateTime(),
                  },
                });
              }),
            );

            article.subArticles = subArticles;
          }

          if (dto.gallery) {
            const galleryImages = await Promise.all(
              dto.gallery.map(async (galleryImage) => {
                const galleryImageName = this.fileHandler.handleAssetUpload(
                  galleryImage.base64,
                  imagePath,
                  galleryImage.filename,
                );

                const resUploadGallery: any =
                  await this.fileHandler.uploadAssetFTP(
                    galleryImageName,
                    imagePath,
                    remotePath,
                  );
                let galleryFullName: string;
                if (resUploadGallery.success) {
                  galleryFullName =
                    Constants.FTP_ASSET_DOMAIN + 'articles/' + galleryImageName;
                } else {
                  galleryFullName = '';
                }
                this.fileHandler.deleteAssetFile(imagePath + galleryImageName);

                return await tx.articleGallery.create({
                  data: {
                    image: galleryFullName,
                    imageCaption: galleryImage.imageCaption,
                    article: { connect: { id: article.id } },
                    isCover: galleryImage.isCover,
                    createdBy: user.id,
                    createdAt: getUtcDateTime(),
                    updatedAt: getUtcDateTime(),
                  },
                });
              }),
            );

            article.gallery = galleryImages;
          }

          if (!resultUploadFtp.success) {
            return serviceData(
              messages.eng.article['create-article-success-file-error'],
              HttpStatus.CREATED,
              article,
            );
          }

          return serviceData(
            messages.eng.article['create-article-success'],
            HttpStatus.CREATED,
            article,
          );
        },
        {
          // add configuration to extend timeout..
          maxWait: Constants.TRANSACTION_MAX_WAIT,
          timeout: Constants.TRANSACTION_TIMEOUT,
        },
      );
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
        message: article ? 'Slug already used' : 'Slug is available',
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

      const effectiveLimit =
        query.limit > 0 ? parseInt(query.limit) : undefined;

      const skip =
        query.page > 0 && effectiveLimit
          ? (parseInt(query.page) - 1) * effectiveLimit
          : 0;

      let articles: any = await this.prisma.article.findMany({
        where: {
          isDeleted: false,
          publishStatus: ArticleStatus.PUBLISHED,
          ...(query.search && {
            OR: [
              { title: { contains: query.search } },
              { content: { contains: query.search } },
              { category: { name: { contains: query.search } } },
              { country: { name: { contains: query.search } } },
              { city: { name: { contains: query.search } } },
            ],
          }),
          ...(query.createdByUser && {
            user: { username: query.createdByUser },
          }),
          ...(query.createdByGroup === 'admin' && { user: { isAdmin: true } }),
          ...(query.createdByGroup === 'traveler' && {
            user: { isTraveler: true },
          }),
          ...(query.category && { category: { name: query.category } }),
          ...(query.tag && { tags: { some: { name: query.tag } } }),
          ...(query.country && { country: { name: query.country } }),
          ...(query.countryId && { country: { id: query.countryId } }),
          ...(query.city && { city: { name: query.city } }),
          ...(query.cityId && { city: { name: query.cityId } }),
        },
        include: {
          country: { select: { id: true, name: true } },
          city: { select: { id: true, name: true } },
          tags: { select: { id: true, name: true } },
          category: {
            select: { id: true, name: true, image: true, icon: true },
          },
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
        // skip: parseInt(query.page) // kode lama....
        //   ? (parseInt(query.page) - 1) * parseInt(query.limit)
        //   : 0,
        // take: parseInt(query.limit),
        skip: skip,
        take: effectiveLimit,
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

      // articles.forEach((article) => {
      //   delete article.user.password;
      //   delete article.user.tokenResetPassword;
      //   delete article.user.tokenFcm;

      //   article.readingTime = readingTime(article.content, {
      //     wordsPerMinute: ConfigEnum.WPM_READING_TIME,
      //   });

      //   article.image =
      //     // this.config.get('APP_URL') +
      //     // AssetsDirEnum.ARTICLE_IMAGE +
      //     article.image;

      //   if (article.category?.image) {
      //     article.category.image =
      //       // this.config.get('APP_URL') +
      //       // AssetsDirEnum.CATEGORY_ICON +
      //       article.category.image;
      //   }

      //   if (
      //     article.user.traveler?.image &&
      //     !article.user.traveler?.image.startsWith('http')
      //   ) {
      //     article.user.traveler.image =
      //       // this.config.get('APP_URL') +
      //       // AssetsDirEnum.TRAVELER_IMAGE +
      //       article.user.traveler.image;
      //   }
      // });

      for (const article of articles) {
        const searchGalleryCover = await this.prisma.articleGallery.findFirst({
          where: { articleId: article.id, isCover: true },
          select: { id: true, image: true, imageCaption: true },
        });

        delete article.user.password;
        delete article.user.tokenResetPassword;
        delete article.user.tokenFcm;

        article.readingTime = readingTime(article.content, {
          wordsPerMinute: ConfigEnum.WPM_READING_TIME,
        });

        article.thumbnail = searchGalleryCover
          ? searchGalleryCover.image
          : article.image
          ? article.image
          : Constants.FALLBACK_IMAGE_ARTICLE;
      }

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
      const article: any = await this.prisma.article.findFirstOrThrow({
        where: {
          OR: [{ id: id }, { slug: id }],
          isDeleted: false,
        },
        include: {
          country: { select: { id: true, name: true } },
          city: { select: { id: true, name: true } },
          tags: { select: { id: true, name: true } },
          category: { select: { id: true, name: true, image: true } },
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

      await this.prisma.article.update({
        where: { id: article.id },
        data: {
          views: { increment: 1 },
        },
      });

      if (article.isSubArticle && article.mainArticleId) {
        const mainArticle = await this.prisma.article.findFirstOrThrow({
          where: { id: article.mainArticleId, isDeleted: false },
          select: { id: true, title: true },
        });

        article.mainArticle = mainArticle;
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
          // this.config.get('APP_URL') +
          // AssetsDirEnum.ARTICLE_IMAGE +
          subArticle.image;
      });

      article.articleGallery.forEach((gallery) => {
        gallery.image =
          // this.config.get('APP_URL') +
          // AssetsDirEnum.ARTICLE_IMAGE +
          gallery.image;
      });

      article.image =
        // this.config.get('APP_URL') +
        // AssetsDirEnum.ARTICLE_IMAGE +
        article.image;

      if (article.category?.image) {
        article.category.image =
          // this.config.get('APP_URL') +
          // AssetsDirEnum.CATEGORY_ICON +
          article.category.image;
      }

      if (
        article.user.traveler?.image &&
        !article.user.traveler?.image.startsWith('http')
      ) {
        article.user.traveler.image =
          // this.config.get('APP_URL') +
          // AssetsDirEnum.TRAVELER_IMAGE +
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

  async readArticle(id: string, user: User) {
    try {
      const article = await this.prisma.article.findFirstOrThrow({
        where: {
          OR: [{ id: id }, { slug: id }],
          isDeleted: false,
        },
      });

      await this.prisma.articleStatistic.create({
        data: {
          articleId: article.id,
          userId: user.id,
          views: 1,
          createdAt: getUtcDateTime(),
        },
      });

      return serviceData(
        messages.eng.article['read-article-success'],
        HttpStatus.OK,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['read-article-fail'], error);
    }
  }

  async update(id: string, dto: CreateArticleDto, user: User) {
    const imagePath: string = AssetsDirEnum.ARTICLE_IMAGE;
    const remotePath: string = AssetsDirEnum.ARTICLE_IMAGE_FTP;

    let uploadedFileName: string;
    let uploadedFileThumbnailName: string;

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const article = await tx.article.findFirstOrThrow({
            where: { id, isDeleted: false },
            include: {
              tags: { select: { id: true } },
            },
          });

          const currentImage: string = getFileName(article?.image);
          console.log(currentImage);
          // const currentThumbnailImage: string = article?.thumbnail
          //   ? getFileName(article?.thumbnail)
          //   : null;

          await tx.article.update({
            where: { id },
            data: {
              tags: { disconnect: article.tags.map((tag) => ({ id: tag.id })) },
            },
          });

          if (dto.image?.filename !== currentImage) {
            // this.fileHandler.deleteAssetFile(imagePath + article.image);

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

            // uploadedFileThumbnailName = this.fileHandler.handleAssetUpload(
            //   dto.imageThumbnail.base64,
            //   imagePath,
            //   dto.imageThumbnail.filename,
            //   true,
            // );

            // const resultUploadThumbnailFtp: any =
            //   await this.fileHandler.uploadAssetFTP(
            //     uploadedFileThumbnailName,
            //     imagePath,
            //     remotePath + 'compressed/',
            //   );

            if (resultUploadFtp.success) {
              this.fileHandler.deleteAssetFile(imagePath + uploadedFileName);

              const isFileExist = await this.fileHandler.checkAssetFTPExist(
                remotePath + currentImage,
              );

              if (isFileExist) {
                this.fileHandler.removeAssetFTP(remotePath + currentImage);
              }

              // if (resultUploadThumbnailFtp.success) {
              //   this.fileHandler.deleteAssetFile(
              //     imagePath + uploadedFileThumbnailName,
              //   );

              //   const isFileThumbnailExist =
              //     await this.fileHandler.checkAssetFTPExist(
              //       remotePath + 'compressed/' + currentThumbnailImage,
              //     );

              //   if (isFileThumbnailExist)
              //     this.fileHandler.removeAssetFTP(
              //       remotePath + 'compressed/' + currentThumbnailImage,
              //     );
              // }
            }
          } else {
            if (currentImage === '') {
              return serviceData(
                messages.eng.article['update-article-fail'],
                HttpStatus.BAD_REQUEST,
                { message: 'Fill the image please..' },
              );
            }
            uploadedFileName = currentImage; //set nama image ke old jika tidak diupdate gamabrnya
            // uploadedFileThumbnailName = currentThumbnailImage;
          }

          const fileFullName =
            Constants.FTP_ASSET_DOMAIN + 'articles/' + uploadedFileName;

          // disabled thumbnail
          // const fileThumbnailName = uploadedFileThumbnailName
          //   ? Constants.FTP_ASSET_DOMAIN +
          //     'articles/compressed/' +
          //     uploadedFileThumbnailName
          //   : null;

          const updatedArticle: any = await tx.article.update({
            where: { id },
            data: {
              title: dto.title,
              ...(dto.slug !== article.slug && { slug: dto.slug }),
              description: dto.description,
              content: dto.content,
              image: dto.image ? fileFullName : article.image,
              // thumbnail: dto.imageThumbnail
              //   ? fileThumbnailName
              //   : article.thumbnail,
              thumbnail: null,
              imageCaption: dto.image
                ? dto.image.imageCaption
                : article.imageCaption,
              publishStatus: dto.publishStatus,
              ...(dto.hasMap && { hasMap: dto.hasMap }),
              ...(dto.placeName && { placeName: dto.placeName }),
              ...(dto.placeAddress && { placeAddress: dto.placeAddress }),
              ...(dto.placeLatitude && { placeLatitude: dto.placeLatitude }),
              ...(dto.placeLongitude && { placeLongitude: dto.placeLongitude }),
              ...(dto.SEOKeyword && { SEOKeyword: dto.SEOKeyword }),
              ...(dto.SEODescription && {
                SEODescription: dto.SEODescription,
              }),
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
              ...(dto.countryId && {
                country: { connect: { id: dto.countryId } },
              }),
              ...(dto.cityId && {
                city: { connect: { id: dto.cityId } },
              }),
              ...(dto.category && {
                category: { connect: { name: dto.category } },
              }),
              isCover: dto.image.isCover,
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
            await tx.article.updateMany({
              where: { mainArticleId: id },
              data: { mainArticleId: null },
            });

            const subArticles = await Promise.all(
              dto.subArticles.map(async (subArticle) => {
                return await tx.article.update({
                  where: { id: subArticle.id },
                  data: {
                    mainArticleId: id,
                    description: subArticle.description,
                    updatedAt: getUtcDateTime(),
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

            let fileGalleryEmpty = false; // for check if gallery payload is empty

            dto.gallery.forEach((image) => {
              if (!image.filename || !image.base64) {
                fileGalleryEmpty = true;
                return;
              }
            });

            if (fileGalleryEmpty) {
              return serviceData(
                messages.eng.article['update-article-fail'],
                HttpStatus.BAD_REQUEST,
                { message: 'Fill the image gallery please..' },
              );
            }

            gallery.forEach(async (image) => {
              // this.fileHandler.deleteAssetFile(imagePath + image.image);
              const currentGalleryImage: string = getFileName(image?.image);

              const isFileExist = await this.fileHandler.checkAssetFTPExist(
                remotePath + currentGalleryImage,
              );
              if (isFileExist) {
                await this.fileHandler.removeAssetFTP(
                  remotePath + currentGalleryImage,
                );
              }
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

                const resUploadGallery: any =
                  await this.fileHandler.uploadAssetFTP(
                    galleryImageName,
                    imagePath,
                    remotePath,
                  );

                if (resUploadGallery.success) {
                  this.fileHandler.deleteAssetFile(
                    imagePath + galleryImageName,
                  );
                }

                const galleryFullName: string =
                  Constants.FTP_ASSET_DOMAIN + 'articles/' + galleryImageName;

                return await tx.articleGallery.create({
                  data: {
                    image: galleryFullName,
                    imageCaption: galleryImage.imageCaption,
                    article: { connect: { id: updatedArticle.id } },
                    isCover: galleryImage.isCover,
                    createdBy: user.id,
                    createdAt: getUtcDateTime(),
                    updatedAt: getUtcDateTime(),
                  },
                });
              }),
            );

            updatedArticle.gallery = galleryImages;
          }

          return serviceData('Update Article Success', HttpStatus.OK, article);
        },
        {
          // add configuration to extend timeout..
          maxWait: Constants.TRANSACTION_MAX_WAIT,
          timeout: Constants.TRANSACTION_TIMEOUT,
        },
      );
    } catch (error) {
      return errorHandler('Update Article Failed', error);
    }
  }

  async remove(id: string, user: User) {
    const imagePath: string = AssetsDirEnum.ARTICLE_IMAGE;
    const remotePath: string = AssetsDirEnum.ARTICLE_IMAGE_FTP;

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

      const featuredFileName: string = getFileName(article.image);

      const isFileFeaturedExist = await this.fileHandler.checkAssetFTPExist(
        remotePath + featuredFileName,
      );

      if (isFileFeaturedExist) {
        await this.fileHandler.moveAssetFTP(remotePath, featuredFileName, true);
      }

      article.articleGallery.forEach(async (gallery) => {
        // this.fileHandler.moveAssetFile(imagePath, gallery.image, true);
        const galleryFileName: string = getFileName(gallery.image);
        const isFileGalleryExist = await this.fileHandler.checkAssetFTPExist(
          remotePath + galleryFileName,
        );
        if (isFileGalleryExist) {
          // await this.fileHandler.removeAssetFTP(remotePath + galleryFileName);
          await this.fileHandler.moveAssetFTP(
            remotePath,
            galleryFileName,
            true,
          );
        }
      });

      await this.prisma.article.updateMany({
        where: { mainArticleId: id },
        data: {
          mainArticleId: null,
        },
      });

      await this.prisma.articleStatistic.deleteMany({
        where: { articleId: id },
      });

      return serviceData(
        messages.eng.article['delete-article-success'],
        HttpStatus.OK,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['delete-article-fail'], error);
    }
  }

  async restore(id: string, user: User) {
    const remotePath: string = AssetsDirEnum.ARTICLE_IMAGE_FTP;
    try {
      const article: any = await this.prisma.article.update({
        where: { id },
        data: {
          isDeleted: false,
          updatedAt: getUtcDateTime(),
          updatedBy: user.id,
          deletedAt: null,
          deletedBy: null,
          articleGallery: {
            updateMany: {
              where: { articleId: id },
              data: {
                isDeleted: false,
                updatedAt: getUtcDateTime(),
                updatedBy: user.id,
                deletedAt: null,
                deletedBy: null,
              },
            },
          },
        },
        include: {
          articleGallery: true,
        },
      });

      const featuredFileName: string = getFileName(article.image);

      const isFileFeaturedExist = await this.fileHandler.checkAssetFTPExist(
        remotePath + AssetsDirEnum.DELETED_FOLDER_FTP + featuredFileName,
      );

      if (isFileFeaturedExist) {
        await this.fileHandler.moveAssetFTP(
          remotePath + AssetsDirEnum.DELETED_FOLDER_FTP,
          featuredFileName,
          false,
          remotePath,
        );
      }

      article.articleGallery.forEach(async (gallery) => {
        const galleryFileName: string = getFileName(gallery.image);
        const isFileGalleryExist = await this.fileHandler.checkAssetFTPExist(
          remotePath + AssetsDirEnum.DELETED_FOLDER_FTP + galleryFileName,
        );
        if (isFileGalleryExist) {
          await this.fileHandler.moveAssetFTP(remotePath, galleryFileName);
        }
      });

      return serviceData(
        messages.eng.article['restore-article-success'],
        HttpStatus.OK,
      );
    } catch (error) {
      return errorHandler(messages.eng.article['restore-article-fail'], error);
    }
  }

  async getCategories(query) {
    try {
      const onlyHaveActiveArticle = query?.onlyHaveActiveArticle;

      let categories: any = await this.prisma.category.findMany({
        where: {
          isDeleted: false,
          ...(!query.is_admin && { NOT: { name: 'news' } }),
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
          articles: {
            select: {
              id: true,
              publishStatus: true,
              isDeleted: true,
            },
          },
        },
        orderBy: { order: 'asc' },
        take: parseInt(query.limit),
      });

      if (onlyHaveActiveArticle == 'true') {
        categories.forEach((category: any) => {
          category.articles = category.articles.filter(
            (article: any) =>
              !article.isDeleted &&
              article.publishStatus == ArticleStatus.PUBLISHED,
          );
        });

        categories = categories.filter(
          (category: any) => category.articles.length > 0,
        );
      }

      categories.forEach((category) => {
        if (category.image) {
          category.image =
            // this.config.get('APP_URL') +
            // AssetsDirEnum.CATEGORY_ICON +
            category.image;
        }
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
              // this.config.get('APP_URL') +
              // AssetsDirEnum.CATEGORY_IMAGE +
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
      let tags: any = await this.prisma.tag.findMany({
        where: {
          isDeleted: false,
          ...(query.search && { name: { contains: query.search } }),
        },
        orderBy: { name: 'asc' },
        take: parseInt(query.limit),
        include: {
          articles: { select: { id: true, publishStatus: true } },
        },
      });

      if (query.random == 'true') {
        tags.sort(() => Math.random() - Math.random());
      }

      if (query.onlyHaveActiveArticle == 'true') {
        tags.forEach((tag) => {
          tag.articles = tag.articles.filter(
            (article: Article) =>
              !article.isDeleted &&
              article.publishStatus == ArticleStatus.PUBLISHED,
          );
        });

        tags = tags.filter((tag) => tag.articles.length > 0);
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
      const onlyHaveActiveArticle = query?.onlyHaveActiveArticle;

      let countries = await this.prisma.country.findMany({
        where: {
          isDeleted: false,
          ...(query?.search && { name: { contains: query?.search } }),
        },
        orderBy: { name: 'asc' },
        take: parseInt(query.limit),
        include: {
          articles: {
            select: {
              id: true,
              publishStatus: true,
              isDeleted: true,
            },
          },
          _count: {
            select: { categoryCountryImages: true, articles: true },
          },
        },
      });

      if (onlyHaveActiveArticle == 'true') {
        countries.forEach((country: any) => {
          country.articles = country.articles.filter(
            (article) =>
              !article.isDeleted &&
              article.publishStatus == ArticleStatus.PUBLISHED,
          );
        });

        countries = countries.filter(
          (country: any) => country.articles.length > 0,
        );
      }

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
      const countryId = query?.countryId;
      const search = query?.search;
      const onlyHaveActiveArticle = query?.onlyHaveActiveArticle;

      let cities: any = await this.prisma.city.findMany({
        where: {
          isDeleted: false,
          ...(countryId && { country: { id: countryId } }),
          ...(search && { name: { contains: search } }),
        },
        orderBy: { name: 'asc' },
        take: parseInt(query.limit),
        include: {
          articles: {
            select: {
              id: true,
              publishStatus: true,
              isDeleted: true,
            },
          },
          _count: {
            select: { articles: true },
          },
          country: { select: { id: true, name: true } },
        },
      });

      if (onlyHaveActiveArticle == 'true') {
        cities.forEach((city: any) => {
          city.articles = city.articles.filter(
            (article) =>
              !article.isDeleted &&
              article.publishStatus == ArticleStatus.PUBLISHED,
          );
        });

        cities = cities.filter((city: any) => city.articles.length > 0);
      }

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

          await tx.articleStatistic.create({
            data: {
              articleId: id,
              userId: user.id,
              likes: -1,
              createdAt: getUtcDateTime(),
            },
          });

          await tx.article.update({
            where: { id: article.id },
            data: {
              likes: {
                decrement: 1,
              },
            },
          });

          const articleLikes = await tx.articleFavorite.count({
            where: { articleId: id },
          });

          return serviceData(
            messages.eng.article['article-already-liked'],
            HttpStatus.OK,
            { isLike: false, articleLikes },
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

        await tx.articleStatistic.create({
          data: {
            articleId: id,
            userId: user.id,
            likes: 1,
            createdAt: getUtcDateTime(),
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

        const articleLikes = await tx.articleFavorite.count({
          where: { articleId: id },
        });

        return serviceData(
          messages.eng.article['like-article-success'],
          HttpStatus.OK,
          { isLike: true, articleLikes },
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

        article.image =
          // this.config.get('APP_URL') +
          // AssetsDirEnum.ARTICLE_IMAGE +
          article.image;

        if (
          article.user.traveler?.image &&
          !article.user.traveler?.image.startsWith('http')
        ) {
          article.user.traveler.image =
            // this.config.get('APP_URL') +
            // AssetsDirEnum.TRAVELER_IMAGE +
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

          await tx.articleStatistic.create({
            data: {
              articleId: id,
              userId: user.id,
              bookmarks: -1,
              createdAt: getUtcDateTime(),
            },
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
            { isBookmarked: false },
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

        await tx.articleStatistic.create({
          data: {
            articleId: id,
            userId: user.id,
            bookmarks: 1,
            createdAt: getUtcDateTime(),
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
          { isBookmarked: true },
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

        article.image =
          // this.config.get('APP_URL') +
          // AssetsDirEnum.ARTICLE_IMAGE +
          article.image;

        if (
          article.user.traveler?.image &&
          !article.user.traveler?.image.startsWith('http')
        ) {
          article.user.traveler.image =
            // this.config.get('APP_URL') +
            // AssetsDirEnum.TRAVELER_IMAGE +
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
}
