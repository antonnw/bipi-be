import { Injectable, HttpStatus } from '@nestjs/common';
import { Article, User } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';

import { PrismaService } from '../prisma/prisma.service';
import { CreateArticleDto, UpdateArticleDto } from './dto';
import { serviceData } from 'src/common/utils';
import { FileHandlerService } from 'src/file-hander/file-handler.service';
import { getUtcDateTime } from 'src/common/utils/get-utc-datetime';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from 'src/logger/logger.service';

@Injectable()
export class ArticlesService {
  constructor(
    private prisma: PrismaService,
    private fileHandler: FileHandlerService,
    private config: ConfigService,
    private logger: LoggerService,
  ) {}

  async create(dto: CreateArticleDto, user: User) {
    const imagePath: string = this.config.getOrThrow('PATH_ARTICLE_IMAGE');
    let uploadedFileName: string;

    try {
      uploadedFileName = this.fileHandler.handleAssetUpload(
        dto.image.base64,
        imagePath,
        dto.image.filename,
      );

      const article: Article = await this.prisma.article.create({
        data: {
          title: dto.title,
          description: dto.description,
          descPreview: dto.descPreview,
          image: uploadedFileName,
          isPublished: dto.isPublished,
          createdBy: user.id,
          createdAt: getUtcDateTime(),
          tags: {
            connectOrCreate: dto.tags.map((tag) => ({
              where: { name: tag },
              create: {
                name: tag,
                createdBy: user.id,
                createdAt: getUtcDateTime(),
              },
            })),
          },
          user: {
            connect: { id: user.id },
          },
          country: {
            connectOrCreate: {
              where: { name: dto.country },
              create: {
                name: dto.country,
                createdBy: user.id,
                createdAt: getUtcDateTime(),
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

      return serviceData('Create Article Success', HttpStatus.CREATED, article);
    } catch (error) {
      this.logger.logToTextFile(error);
      uploadedFileName &&
        this.fileHandler.deleteAssetFile(imagePath + uploadedFileName);
      if (error instanceof PrismaClientKnownRequestError) {
        // error record not found
        if (error.code === 'P2025') {
          return serviceData(
            'Create Article Failed',
            HttpStatus.NOT_FOUND,
            null,
            error.meta.cause,
          );
        }
      }

      return serviceData(
        'Create Article Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error.response ? error.response.message : error,
      );
    }
  }

  async findAll() {
    try {
      const articles = await this.prisma.article.findMany({
        where: { isDeleted: false },
        include: {
          country: {
            select: { name: true },
          },
          tags: {
            select: { name: true },
          },
        },
      });

      return serviceData('Get Articles Success', HttpStatus.OK, articles);
    } catch (error) {
      this.logger.logToTextFile(error);
      return serviceData(
        'Get Articles Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error,
      );
    }
  }

  async findOne(id: string) {
    try {
      const article = await this.prisma.article.findFirstOrThrow({
        where: { id, isDeleted: false },
        include: {
          country: {
            select: { name: true },
          },
          tags: {
            select: { name: true },
          },
        },
      });

      return serviceData('Get Article Success', HttpStatus.OK, article);
    } catch (error) {
      this.logger.logToTextFile(error);
      if (error.name == 'NotFoundError') {
        return serviceData(
          'Get Article Failed',
          HttpStatus.NOT_FOUND,
          null,
          error.message,
        );
      }

      return serviceData(
        'Get Article Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error,
      );
    }
  }

  async update(id: string, dto: UpdateArticleDto, user: User) {
    const imagePath: string = this.config.getOrThrow('PATH_ARTICLE_IMAGE');
    let uploadedFileName: string;

    try {
      const article = await this.prisma.article.findFirstOrThrow({
        where: { id, isDeleted: false },
        include: {
          tags: {
            select: { id: true },
          },
        },
      });

      await this.prisma.article.update({
        where: { id },
        data: {
          tags: {
            disconnect: article.tags.map((tag) => ({ id: tag.id })),
          },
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

      const updatedArticle: Article = await this.prisma.article.update({
        where: { id },
        data: {
          title: dto.title,
          description: dto.description,
          descPreview: dto.descPreview,
          image: dto.image ? uploadedFileName : article.image,
          isPublished: dto.isPublished,
          updatedBy: user.id,
          updatedAt: getUtcDateTime(),
          tags: {
            connectOrCreate: dto.tags.map((tag) => ({
              where: { name: tag },
              create: {
                name: tag,
                createdBy: user.id,
                createdAt: getUtcDateTime(),
              },
            })),
          },
          user: {
            connect: { id: user.id },
          },
          country: {
            connectOrCreate: {
              where: { name: dto.country },
              create: {
                name: dto.country,
                createdBy: user.id,
                createdAt: getUtcDateTime(),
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

      return serviceData(
        'Update Article Success',
        HttpStatus.OK,
        updatedArticle,
      );
    } catch (error) {
      this.logger.logToTextFile(error);
      uploadedFileName &&
        this.fileHandler.deleteAssetFile(imagePath + uploadedFileName);
      if (error instanceof PrismaClientKnownRequestError) {
        // error record  not found
        if (error.code === 'P2025') {
          return serviceData(
            'Update Article Failed',
            HttpStatus.NOT_FOUND,
            null,
            error.meta.cause,
          );
        }
      }

      if (error.name == 'NotFoundError') {
        return serviceData(
          'Get Article Failed',
          HttpStatus.NOT_FOUND,
          null,
          error.message,
        );
      }

      return serviceData(
        'Update Article Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error.response ? error.response.message : error,
      );
    }
  }

  async remove(id: string, user: User) {
    const imagePath: string = this.config.getOrThrow('PATH_ARTICLE_IMAGE');

    try {
      const article: Article = await this.prisma.article.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: getUtcDateTime(),
          deletedBy: user.id,
        },
      });

      this.fileHandler.moveAssetFile(imagePath, article.image, true);

      return serviceData('Delete Article Success', HttpStatus.OK);
    } catch (error) {
      this.logger.logToTextFile(error);
      if (error instanceof PrismaClientKnownRequestError) {
        // error record not found
        if (error.code === 'P2025') {
          return serviceData(
            'Delete Article Failed',
            HttpStatus.NOT_FOUND,
            null,
            error.meta.cause,
          );
        }
      }

      return serviceData(
        'Delete Article Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error.response ? error.response.message : error,
      );
    }
  }
}
