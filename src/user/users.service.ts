import { Injectable, HttpStatus, UnauthorizedException } from '@nestjs/common';
import { User } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto, UpdateUserSettingDto } from './dto';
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
      */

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
          ...(query.topContributor === 'true' && {
            articles: { _count: 'desc' },
          }),
        },
        skip: parseInt(query.page)
          ? (parseInt(query.page) - 1) * parseInt(query.limit)
          : 0,
        take: parseInt(query.limit),
      });

      users.forEach((user) => {
        delete user.password;
        delete user.tokenResetPassword;
        delete user.tokenFcm;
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
          articles: {
            where: { isDeleted: false },
            include: {
              country: { select: { name: true } },
              city: { select: { name: true } },
              tags: { select: { name: true } },
              category: { select: { name: true } },
            },
          },
        },
      });

      delete user.password;
      delete user.tokenResetPassword;
      delete user.tokenFcm;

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

  async settingProfile(loggedInUser: User) {
    try {
      const user = await this.prisma.user.findFirstOrThrow({
        where: { id: loggedInUser.id, isDeleted: false, isBlocked: false },
        include: {
          traveler: true,
        },
      });

      delete user.password;
      delete user.tokenResetPassword;
      delete user.tokenFcm;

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

  async updateSettingProfile(dto: UpdateProfileDto, loggedInUser: User) {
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
                // TODO: update occupation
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

  async setting(user: User) {
    try {
      const userSetting = await this.prisma.userSetting.findFirstOrThrow({
        where: { userId: user.id },
      });

      return serviceData(
        messages.eng.user['get-user-setting-success'],
        HttpStatus.OK,
        userSetting,
      );
    } catch (error) {
      this.logger.logToTextFile(error);
      return errorHandler(messages.eng.user['get-user-setting-fail'], error);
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
      this.logger.logToTextFile(error);
      return errorHandler(messages.eng.user['update-user-setting-fail'], error);
    }
  }

  async articlesStatistic(user: User) {
    try {
      const articles = await this.prisma.article.findMany({
        where: { userId: user.id, isDeleted: false },
      });

      return serviceData(
        messages.eng.user['get-user-statistic-success'],
        HttpStatus.OK,
        articles,
      );
    } catch (error) {
      this.logger.logToTextFile(error);
      return errorHandler(messages.eng.user['get-user-statistic-fail'], error);
    }
  }

  async articleStatistic(articleId: string, user: User) {
    try {
      const article = await this.prisma.article.findFirstOrThrow({
        where: { id: articleId, isDeleted: false },
      });

      if (article.userId !== user.id) {
        return serviceData(
          messages.eng.user['get-user-statistic-fail'],
          HttpStatus.FORBIDDEN,
          null,
          { message: 'Unauthorized access to article' },
        );
      }

      return serviceData(
        messages.eng.user['get-user-statistic-success'],
        HttpStatus.OK,
        article,
      );
    } catch (error) {
      this.logger.logToTextFile(error);
      return errorHandler(messages.eng.user['get-user-statistic-fail'], error);
    }
  }
}
