import { Injectable, HttpStatus } from '@nestjs/common';
import { Merchant, User, Country } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';

import { PrismaService } from '../prisma/prisma.service';
import { CreateHotelDto, UpdateHotelDto } from './dto';
import { serviceData } from 'src/common/utils';
import { FileHandlerService } from 'src/file-hander/file-handler.service';
import { getUtcDateTime } from 'src/common/utils/get-utc-datetime';
import { MerchantCategoryEnum } from 'src/common/enum';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from 'src/logger/logger.service';

@Injectable()
export class HotelsService {
  constructor(
    private prisma: PrismaService,
    private fileHandler: FileHandlerService,
    private config: ConfigService,
    private logger: LoggerService,
  ) {}

  async create(dto: CreateHotelDto, user: User) {
    const imagePath = this.config.getOrThrow('PATH_HOTEL_IMAGE');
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

      const hotel: Merchant = await this.prisma.merchant.create({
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
          merchantHotel: {
            create: {
              star: dto.star,
              avgRating: dto.avgRating,
              basePrice: dto.basePrice,
              createdBy: user.id,
              createdAt: getUtcDateTime(),
            },
          },
          merchantCategory: {
            connect: { name: MerchantCategoryEnum.HOTEL },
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
          merchantHotel: {
            select: { star: true, avgRating: true, basePrice: true },
          },
          city: {
            select: { name: true },
          },
        },
      });

      return serviceData('Create Hotel Success', HttpStatus.CREATED, hotel);
    } catch (error) {
      this.logger.logToTextFile(error);
      uploadedFileName &&
        this.fileHandler.deleteAssetFile(imagePath + uploadedFileName);
      if (error instanceof PrismaClientKnownRequestError) {
        // error record not found
        if (error.code === 'P2025') {
          return serviceData(
            'Create Hotel Failed',
            HttpStatus.NOT_FOUND,
            null,
            error.meta.cause,
          );
        }
        // TODO: M ASK THIS
        // P2014 user sudah dibuat
      }

      return serviceData(
        'Create Hotel Failed',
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
          merchantCategory: { name: MerchantCategoryEnum.HOTEL },
        },
        include: {
          merchantHotel: {
            select: { star: true, avgRating: true, basePrice: true },
          },
          city: {
            select: { name: true },
          },
        },
      });

      return serviceData('Get Hotels Success', HttpStatus.OK, hotels);
    } catch (error) {
      this.logger.logToTextFile(error);
      return serviceData(
        'Get Hotels Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error,
      );
    }
  }

  async findOne(id: string) {
    try {
      const hotel: Merchant = await this.prisma.merchant.findFirstOrThrow({
        where: { id, isDeleted: false },
        include: {
          merchantHotel: {
            select: { star: true, avgRating: true, basePrice: true },
          },
          city: {
            select: { name: true },
          },
        },
      });

      return serviceData('Get Hotel Success', HttpStatus.OK, hotel);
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
        'Get Hotel Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error,
      );
    }
  }

  async update(id: string, dto: UpdateHotelDto, user: User) {
    const imagePath = this.config.getOrThrow('PATH_HOTEL_IMAGE');
    let uploadedFileName: string;

    try {
      const hotel: Merchant = await this.prisma.merchant.findFirstOrThrow({
        where: { id, isDeleted: false },
      });

      if (dto.image) {
        this.fileHandler.deleteAssetFile(imagePath + hotel.image);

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

      const updatedHotel: Merchant = await this.prisma.merchant.update({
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
          merchantHotel: {
            update: {
              star: dto.star,
              avgRating: dto.avgRating,
              basePrice: dto.basePrice,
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
          merchantHotel: {
            select: { star: true, avgRating: true, basePrice: true },
          },
          city: {
            select: { name: true },
          },
        },
      });

      return serviceData('Update Hotel Success', HttpStatus.OK, updatedHotel);
    } catch (error) {
      this.logger.logToTextFile(error);
      uploadedFileName &&
        this.fileHandler.deleteAssetFile(imagePath + uploadedFileName);
      if (error instanceof PrismaClientKnownRequestError) {
        // error record  not found
        if (error.code === 'P2025') {
          return serviceData(
            'Update Hotel Failed',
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
        'Update Hotel Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error.response ? error.response.message : error,
      );
    }
  }

  async remove(id: string, user: User) {
    try {
      const hotel: Merchant = await this.prisma.merchant.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: getUtcDateTime(),
          deletedBy: user.id,
          merchantHotel: {
            update: {
              isDeleted: true,
              deletedAt: getUtcDateTime(),
              deletedBy: user.id,
            },
          },
        },
      });

      this.fileHandler.moveAssetFile(
        this.config.getOrThrow('PATH_HOTEL_IMAGE'),
        hotel.image,
        true,
      );

      return serviceData('Delete Hotel Success', HttpStatus.OK);
    } catch (error) {
      this.logger.logToTextFile(error);
      if (error instanceof PrismaClientKnownRequestError) {
        // error record not found
        if (error.code === 'P2025') {
          return serviceData(
            'Delete Hotel Failed',
            HttpStatus.NOT_FOUND,
            null,
            error.meta.cause,
          );
        }
      }

      return serviceData(
        'Delete Hotel Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error,
      );
    }
  }
}
