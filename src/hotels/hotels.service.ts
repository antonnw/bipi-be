import { Injectable, HttpStatus, Inject } from '@nestjs/common';
import { Merchant, User, Country, PrismaClient } from '@prisma/client';

// import { PrismaService } from '../prisma/prisma.service';
import { CreateHotelDto, UpdateHotelDto } from './dto';
import { serviceData, getUtcDateTime, errorHandler } from 'src/common/utils';
import { FileHandlerService } from 'src/file-hander/file-handler.service';
import { MerchantCategoryEnum } from 'src/common/enum';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from 'src/logger/logger.service';

@Injectable()
export class HotelsService {
  constructor(
    // private prisma: PrismaService,
    @Inject('bipi') private readonly prisma: PrismaClient,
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

      // const country: Country = await this.prisma.country.upsert({
      //   where: { name: dto.country },
      //   update: {},
      //   create: {
      //     name: dto.country,
      //     createdBy: user.id,
      //     createdAt: getUtcDateTime(),
      //   },
      // });

      // ! NOTE: di remark karena penambahan province
      // const hotel: Merchant = await this.prisma.merchant.create({
      //   data: {
      //     name: dto.name,
      //     phone1: dto.phone1,
      //     phone2: dto.phone2,
      //     phone3: dto.phone3,
      //     image: uploadedFileName,
      //     npwp: dto.npwp,
      //     address: dto.address,
      //     zipCode: dto.zipCode,
      //     picName: dto.picName,
      //     picPhone: dto.picPhone,
      //     picEmail: dto.picEmail,
      //     createdBy: user.id,
      //     createdAt: getUtcDateTime(),
      //     merchantHotel: {
      //       create: {
      //         star: dto.star,
      //         avgRating: dto.avgRating,
      //         basePrice: dto.basePrice,
      //         createdBy: user.id,
      //         createdAt: getUtcDateTime(),
      //       },
      //     },
      //     merchantCategory: {
      //       connect: { name: MerchantCategoryEnum.HOTEL },
      //     },
      //     user: {
      //       connect: { email: user.email },
      //     },
      //     // city: {
      //     //   connectOrCreate: {
      //     //     where: { name: dto.city },
      //     //     create: {
      //     //       name: dto.city,
      //     //       createdBy: user.id,
      //     //       createdAt: getUtcDateTime(),
      //     //       country: {
      //     //         connect: { id: country.id },
      //     //       },
      //     //     },
      //     //   },
      //     // },
      //   },
      //   include: {
      //     merchantHotel: {
      //       select: { star: true, avgRating: true, basePrice: true },
      //     },
      //     city: {
      //       select: { name: true },
      //     },
      //   },
      // });

      return serviceData('Create Hotel Success', HttpStatus.CREATED);
    } catch (error) {
      uploadedFileName &&
        this.fileHandler.deleteAssetFile(imagePath + uploadedFileName);
      return errorHandler('Create Hotel Failed', error);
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
      return errorHandler('Get Hotel Failed', error);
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

      // const country: Country = await this.prisma.country.upsert({
      //   where: { name: dto.country },
      //   update: {},
      //   create: {
      //     name: dto.country,
      //     createdBy: user.id,
      //     createdAt: getUtcDateTime(),
      //   },
      // });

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
          // city: {
          //   connectOrCreate: {
          //     where: { name: dto.city },
          //     create: {
          //       name: dto.city,
          //       createdBy: user.id,
          //       createdAt: getUtcDateTime(),
          //       country: {
          //         connect: { id: country.id },
          //       },
          //     },
          //   },
          // },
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
      uploadedFileName &&
        this.fileHandler.deleteAssetFile(imagePath + uploadedFileName);
      return errorHandler('Update Hotel Failed', error);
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
      return errorHandler('Delete Hotel Failed', error);
    }
  }
}
