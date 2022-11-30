import { Injectable, HttpStatus } from '@nestjs/common';
import { User } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto';
import { serviceData, getUtcDateTime, errorHandler } from 'src/common/utils';
import { FileHandlerService } from 'src/file-hander/file-handler.service';
import { LoggerService } from 'src/logger/logger.service';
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
      /*
        queries
        - mandatory
          - limit = number
        - optional
          - role = [admin, traveler, merchant]
          - topContributor = boolean
          - orderBy = fieldName
          - order = [asc, desc]
          - page = number

          articles?limit=10&page=1&createdByUser=1&createdByGroup=admin&status=published&category=food&country=indonesia&city=jakarta&tag=travel&orderBy=createdAt&order=desc
      */

      if (!query.limit) {
        return serviceData('Bad request', HttpStatus.BAD_REQUEST, null, {
          message: 'query limit cannot be empty',
        });
      }

      const users = await this.prisma.user.findMany({
        where: {
          isDeleted: false,
          ...(query.role == 'admin' && { isAdmin: true }),
          ...(query.role == 'traveler' && { isTraveler: true }),
          ...(query.role == 'merchant' && { isMerchant: true }),
        },
        include: {
          traveler: true,
          _count: {
            select: { articles: true },
          },
        },
        orderBy: {
          ...(query.orderBy && { [query.orderBy]: query.order }),
          // TODO: test wich one is working
          ...(query.topContributor && { articles: { _count: 'desc' } }),
          // ...(query.topContributor && { _count: { articles: 'desc' } }),
        },
        skip: query.page ? (query.page - 1) * query.limit : 0,
        take: query.limit,
      });

      return serviceData(
        messages.eng.user['get-users-success'],
        HttpStatus.OK,
        users,
      );
    } catch (error) {
      this.logger.logToTextFile(error);
      return errorHandler(messages.eng.user['get-users-fail'], error);
    }
  }

  async profile(username: string) {
    try {
      const user = await this.prisma.user.findFirstOrThrow({
        where: { username, isDeleted: false, isBlocked: false },
        include: {
          traveler: true,
        },
      });

      return serviceData(
        messages.eng.user['get-profile-success'],
        HttpStatus.OK,
        user,
      );
    } catch (error) {
      this.logger.logToTextFile(error);
      return errorHandler(messages.eng.user['get-profile-fail'], error);
    }
  }

  async updateProfile(dto: UpdateProfileDto, loggedInUser: User) {
    const imagePath = this.config.getOrThrow('PATH_TRAVELER_IMAGE');
    let uploadedFileName: string;

    try {
      return await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.findFirstOrThrow({
          where: { id: loggedInUser.id, isDeleted: false, isBlocked: false },
          include: {
            traveler: true,
          },
        });

        const updatedUser: User = await this.prisma.user.update({
          where: { id: loggedInUser.id },
          data: {
            email: dto.email,
            username: dto.username,
            traveler: {
              update: {
                name: dto.name,
                birthDate: dto.birthDate,
                bio: dto.bio,
              },
            },
            updatedBy: loggedInUser.id,
            updatedAt: getUtcDateTime(),
          },
        });

        if (dto.image) {
          this.fileHandler.deleteAssetFile(imagePath + user.traveler.image);

          uploadedFileName = this.fileHandler.handleAssetUpload(
            dto.image.base64,
            imagePath,
            dto.image.filename,
          );
        }

        const updatedTraveler = await this.prisma.traveler.update({
          where: { userId: user.id },
          data: {
            image: uploadedFileName,
          },
        });

        return serviceData(
          messages.eng.user['update-profile-success'],
          HttpStatus.OK,
          updatedUser,
        );
      });
    } catch (error) {
      this.logger.logToTextFile(error);
      return errorHandler(messages.eng.user['update-profile-fail'], error);
    }
  }
}
