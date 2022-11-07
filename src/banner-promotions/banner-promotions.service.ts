import { Injectable, HttpStatus } from '@nestjs/common';
import { BannerPromotion, User } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

import { PrismaService } from '../prisma/prisma.service';
import { CreateBannerDto } from './dto';
import { serviceData, getUtcDateTime, errorHandler } from 'src/common/utils';
import { FileHandlerService } from 'src/file-hander/file-handler.service';
import { LoggerService } from 'src/logger/logger.service';

@Injectable()
export class BannerPromotionsService {
  constructor(
    private prisma: PrismaService,
    private fileHandler: FileHandlerService,
    private config: ConfigService,
    private logger: LoggerService,
  ) {}

  async create(dto: CreateBannerDto, user: User) {
    const imagePath = this.config.getOrThrow('PATH_BANNER_IMAGE');
    let uploadedFileName: string;

    try {
      const bannersCount: number = await this.prisma.bannerPromotion.count({
        where: { isDeleted: false },
      });

      if (bannersCount >= 4) {
        return serviceData('Banner Limit Reached', HttpStatus.FORBIDDEN);
      }

      uploadedFileName = this.fileHandler.handleAssetUpload(
        dto.image.base64,
        imagePath,
        dto.image.filename,
      );

      const banner: BannerPromotion = await this.prisma.bannerPromotion.create({
        data: {
          image: uploadedFileName,
          isPublished: dto.isPublished,
          createdBy: user.id,
          createdAt: getUtcDateTime(),
        },
      });

      return serviceData('Create Banner Success', HttpStatus.CREATED, banner);
    } catch (error) {
      this.logger.logToTextFile(error);
      uploadedFileName &&
        this.fileHandler.deleteAssetFile(imagePath + uploadedFileName);
      return errorHandler('Create Banner Failed', error);
    }
  }

  async findAll() {
    try {
      const banners = await this.prisma.bannerPromotion.findMany({
        where: { isDeleted: false },
      });

      return serviceData('Get Banners Success', HttpStatus.OK, banners);
    } catch (error) {
      this.logger.logToTextFile(error);
      return errorHandler('Get Banners Failed', error);
    }
  }

  async update(id: string, dto: CreateBannerDto, user: User) {
    const imagePath = this.config.getOrThrow('PATH_BANNER_IMAGE');
    let uploadedFileName: string;

    try {
      const banner = await this.prisma.bannerPromotion.update({
        where: { id },
        data: {
          isPublished: dto.isPublished,
          updatedBy: user.id,
          updatedAt: getUtcDateTime(),
        },
      });

      this.fileHandler.deleteAssetFile(imagePath + banner.image);

      uploadedFileName = this.fileHandler.handleAssetUpload(
        dto.image.base64,
        imagePath,
        dto.image.filename,
      );

      const updatedBanner = await this.prisma.bannerPromotion.update({
        where: { id },
        data: {
          image: uploadedFileName,
        },
      });

      return serviceData('Update Banner Success', HttpStatus.OK, updatedBanner);
    } catch (error) {
      this.logger.logToTextFile(error);
      return errorHandler('Update Banner Failed', error);
    }
  }

  async remove(id: string, user: User) {
    const imagePath = this.config.getOrThrow('PATH_BANNER_IMAGE');

    try {
      const bannerPromotion: BannerPromotion =
        await this.prisma.bannerPromotion.update({
          where: { id },
          data: {
            isDeleted: true,
            deletedAt: getUtcDateTime(),
            deletedBy: user.id,
          },
        });

      this.fileHandler.moveAssetFile(imagePath, bannerPromotion.image, true);

      return serviceData('Delete Banner Success', HttpStatus.OK);
    } catch (error) {
      this.logger.logToTextFile(error);
      return errorHandler('Delete Banner Failed', error);
    }
  }
}
