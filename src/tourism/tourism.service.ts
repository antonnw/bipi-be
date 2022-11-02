import { Injectable, HttpStatus } from '@nestjs/common';
import { Merchant, User, Country } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';
import { ConfigService } from '@nestjs/config';

import { PrismaService } from '../prisma/prisma.service';
import { CreateTourismDto, UpdateTourismDto } from './dto';
import { serviceData } from 'src/common/utils';
import { FileHandlerService } from 'src/file-hander/file-handler.service';
import { getUtcDateTime } from 'src/common/utils/get-utc-datetime';
import { MerchantCategoryEnum } from 'src/common/enum';
import { LoggerService } from 'src/logger/logger.service';

@Injectable()
export class TourismService {
  constructor(
    private prisma: PrismaService,
    private fileHandler: FileHandlerService,
    private config: ConfigService,
    private logger: LoggerService,
  ) {}

  async create(dto: CreateTourismDto, user: User) {
    const imagePath: string = this.config.getOrThrow('PATH_TOURISM_IMAGE');
    let uploadedFileName: string;

    try {
      uploadedFileName = this.fileHandler.handleAssetUpload(
        dto.image.base64,
        imagePath,
        dto.image.filename,
      );

      const country: Country = await this.prisma.country.upsert({
        where: { name: dto.country },
        update: {},
        create: {
          name: dto.country,
          createdBy: user.id,
          createdAt: getUtcDateTime(),
        },
      });

      const tourism: Merchant = await this.prisma.merchant.create({
        data: {
          name: dto.name,
          phone1: dto.phone1,
          phone2: dto.phone2,
          phone3: dto.phone3,
          image: uploadedFileName,
          npwp: dto.npwp,
          address: dto.address,
          zipCode: dto.zipCode,
          picName: dto.picName,
          picPhone: dto.picPhone,
          picEmail: dto.picEmail,
          createdBy: user.id,
          createdAt: getUtcDateTime(),
          merchantTourism: {
            create: {
              avgRating: dto.avgRating,
              createdBy: user.id,
              createdAt: getUtcDateTime(),
            },
          },
          merchantCategory: {
            connect: { name: MerchantCategoryEnum.TOURISM },
          },
          user: {
            // TODO: M ASK THIS
            connect: { email: dto.userEmail },
          },
          city: {
            connectOrCreate: {
              where: { name: dto.city },
              create: {
                name: dto.city,
                createdBy: user.id,
                createdAt: getUtcDateTime(),
                country: {
                  connect: { id: country.id },
                },
              },
            },
          },
        },
        include: {
          merchantTourism: {
            select: { avgRating: true },
          },
          city: {
            select: { name: true },
          },
        },
      });

      return serviceData('Create Tourism Success', HttpStatus.CREATED, tourism);
    } catch (error) {
      this.logger.logToTextFile(error);
      uploadedFileName &&
        this.fileHandler.deleteAssetFile(imagePath + uploadedFileName);
      if (error instanceof PrismaClientKnownRequestError) {
        // error record not found
        if (error.code === 'P2025') {
          return serviceData(
            'Create Tourism Failed',
            HttpStatus.NOT_FOUND,
            null,
            error.meta.cause,
          );
        }
        // TODO: M ASK THIS
        // P2014 user sudah dibuat
      }

      return serviceData(
        'Create Tourism Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error.response ? error.response.message : error,
      );
    }
  }

  async findAll() {
    try {
      const hotels = await this.prisma.merchant.findMany({
        where: {
          isDeleted: false,
          merchantCategory: { name: MerchantCategoryEnum.TOURISM },
        },
        include: {
          merchantTourism: {
            select: { avgRating: true },
          },
          city: {
            select: { name: true },
          },
        },
      });

      return serviceData('Get Tourisms Success', HttpStatus.OK, hotels);
    } catch (error) {
      this.logger.logToTextFile(error);
      return serviceData(
        'Get Tourisms Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error,
      );
    }
  }

  async findOne(id: string) {
    try {
      const merchant = await this.prisma.merchant.findUniqueOrThrow({
        where: { id },
        include: {
          merchantTourism: {
            select: { avgRating: true },
          },
          city: {
            select: { name: true },
          },
        },
      });

      return serviceData('Get Tourism Success', HttpStatus.OK, merchant);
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
        'Get Tourism Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error,
      );
    }
  }

  async update(id: string, dto: UpdateTourismDto, user: User) {
    const imagePath: string = this.config.getOrThrow('PATH_TOURISM_IMAGE');
    let uploadedFileName: string;

    try {
      const tourism: Merchant = await this.prisma.merchant.findUniqueOrThrow({
        where: { id },
      });

      if (dto.image) {
        this.fileHandler.deleteAssetFile(imagePath + tourism.image);

        uploadedFileName = this.fileHandler.handleAssetUpload(
          dto.image.base64,
          imagePath,
          dto.image.filename,
        );
      }

      const country: Country = await this.prisma.country.upsert({
        where: { name: dto.country },
        update: {},
        create: {
          name: dto.country,
          createdBy: user.id,
          createdAt: getUtcDateTime(),
        },
      });

      if (dto.userEmail) {
        await this.prisma.merchant.update({
          where: { id },
          data: {
            user: {
              connect: { email: dto.userEmail },
            },
          },
        });
      }

      const updatedTourism: Merchant = await this.prisma.merchant.update({
        where: { id },
        data: {
          name: dto.name,
          phone1: dto.phone1,
          phone2: dto.phone2,
          phone3: dto.phone3,
          image: uploadedFileName,
          npwp: dto.npwp,
          address: dto.address,
          zipCode: dto.zipCode,
          picName: dto.picName,
          picPhone: dto.picPhone,
          picEmail: dto.picEmail,
          updatedBy: user.id,
          updatedAt: getUtcDateTime(),
          merchantTourism: {
            update: {
              avgRating: dto.avgRating,
              updatedBy: user.id,
              updatedAt: getUtcDateTime(),
            },
          },
          city: {
            connectOrCreate: {
              where: { name: dto.city },
              create: {
                name: dto.city,
                createdBy: user.id,
                createdAt: getUtcDateTime(),
                country: {
                  connect: { id: country.id },
                },
              },
            },
          },
        },
        include: {
          merchantTourism: {
            select: { avgRating: true },
          },
          city: {
            select: { name: true },
          },
        },
      });

      return serviceData(
        'Update Tourism Success',
        HttpStatus.OK,
        updatedTourism,
      );
    } catch (error) {
      this.logger.logToTextFile(error);
      uploadedFileName &&
        this.fileHandler.deleteAssetFile(imagePath + uploadedFileName);
      if (error instanceof PrismaClientKnownRequestError) {
        // error record  not found
        if (error.code === 'P2025') {
          return serviceData(
            'Update Tourism Failed',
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
        'Update Tourism Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error.response ? error.response.message : error,
      );
    }
  }

  async remove(id: string, user: User) {
    const imagePath: string = this.config.getOrThrow('PATH_TOURISM_IMAGE');
    try {
      const tourism: Merchant = await this.prisma.merchant.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: getUtcDateTime(),
          deletedBy: user.id,
          merchantTourism: {
            update: {
              isDeleted: true,
              deletedAt: getUtcDateTime(),
              deletedBy: user.id,
            },
          },
        },
      });

      this.fileHandler.moveAssetFile(imagePath, tourism.image, true);

      return serviceData('Delete Tourism Success', HttpStatus.OK);
    } catch (error) {
      this.logger.logToTextFile(error);
      if (error instanceof PrismaClientKnownRequestError) {
        // error record not found
        if (error.code === 'P2025') {
          return serviceData(
            'Delete Tourism Failed',
            HttpStatus.NOT_FOUND,
            null,
            error.meta.cause,
          );
        }
      }

      return serviceData(
        'Delete Tourism Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error,
      );
    }
  }
}
