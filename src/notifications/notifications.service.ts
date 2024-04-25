import { Injectable, HttpStatus, Inject } from '@nestjs/common';
import { PrismaClient, User } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

// import { PrismaService } from '../prisma/prisma.service';
import { serviceData, getUtcDateTime, errorHandler } from 'src/common/utils';
import { LoggerService } from 'src/logger/logger.service';
import { AssetsDirEnum } from 'src/common/enum';
import * as messages from 'src/common/messages.json';

@Injectable()
export class NotificationsService {
  constructor(
    // private prisma: PrismaService,
    @Inject('bipi') private readonly prisma: PrismaClient,
    private config: ConfigService,
  ) {}

  async createNotification(
    userFromId: string,
    userToId: string,
    relationId: string,
    data: { subject: string; description: string; type: number },
    commentId?: string,
  ) {
    await this.prisma.notification.create({
      data: {
        subject: data.subject,
        description: data.description,
        type: data.type,
        relationId,
        userTo: {
          connect: { id: userToId },
        },
        userFrom: {
          connect: { id: userFromId },
        },
        commentId,
        createdAt: getUtcDateTime(),
        createdBy: userFromId,
      },
    });
  }

  async findAll(query: any, user: User) {
    try {
      const notifications: any = await this.prisma.notification.findMany({
        where: {
          isDeleted: false,
          userIdTo: user.id,
          ...(query.type ? { type: query.type } : {}),
        },
        include: { userFrom: { include: { traveler: true } } },
        orderBy: {
          createdAt: 'desc',
        },
        skip: parseInt(query.page)
          ? (parseInt(query.page) - 1) * parseInt(query.limit)
          : 0,
        take: parseInt(query.limit),
      });

      notifications.forEach(async (notification) => {
        delete notification.userFrom.password;
        delete notification.userFrom.tokenResetPassword;
        delete notification.userFrom.tokenFcm;

        if (
          notification.userFrom.traveler?.image &&
          !notification.userFrom.traveler?.image.startsWith('http')
        ) {
          notification.userFrom.traveler.image =
            // this.config.get('APP_URL') +
            // AssetsDirEnum.TRAVELER_IMAGE +
            notification.userFrom.traveler.image;
        }

        notification.article = await this.prisma.article.findFirst({
          where: { id: notification.relationId, isDeleted: false },
        });

        if (!notification.article) {
          // delete this index of array
          notifications.splice(notifications.indexOf(notification), 1);
        }

        if (notification.article) {
          notification.article.image =
            // this.config.get('APP_URL') +
            // AssetsDirEnum.ARTICLE_IMAGE +
            notification.article.image;
        }
      });

      return serviceData(
        messages.eng.notification['get-notifications-success'],
        HttpStatus.OK,
        notifications,
      );
    } catch (error) {
      return errorHandler(
        messages.eng.notification['get-notifications-fail'],
        error,
      );
    }
  }

  async readNotification(id: string, user: User) {
    try {
      await this.prisma.notification.update({
        where: { id },
        data: { isRead: true, updatedAt: getUtcDateTime(), updatedBy: user.id },
      });

      return serviceData(
        messages.eng.notification['read-notification-success'],
        HttpStatus.OK,
      );
    } catch (error) {
      return errorHandler(
        messages.eng.notification['read-notification-fail'],
        error,
      );
    }
  }

  async readAllNotifications(user: User) {
    try {
      await this.prisma.notification.updateMany({
        where: {
          userIdTo: user.id,
        },
        data: {
          isRead: true,
          updatedAt: getUtcDateTime(),
          updatedBy: user.id,
        },
      });

      return serviceData(
        messages.eng.notification['read-notification-success'],
        HttpStatus.OK,
      );
    } catch (error) {
      return errorHandler(
        messages.eng.notification['read-notification-fail'],
        error,
      );
    }
  }

  async remove(id: string, user: User) {
    try {
      await this.prisma.notification.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: getUtcDateTime(),
          deletedBy: user.id,
        },
      });

      return serviceData(
        messages.eng.notification['delete-notification-success'],
        HttpStatus.OK,
      );
    } catch (error) {
      return errorHandler(
        messages.eng.notification['delete-notification-fail'],
        error,
      );
    }
  }

  async removeAllReaded(user: User) {
    try {
      await this.prisma.notification.updateMany({
        where: {
          isDeleted: false,
          isRead: true,
          userIdTo: user.id,
        },
        data: {
          isDeleted: true,
          deletedAt: getUtcDateTime(),
          deletedBy: user.id,
        },
      });

      return serviceData(
        messages.eng.notification['delete-notification-success'],
        HttpStatus.OK,
      );
    } catch (error) {
      return errorHandler(
        messages.eng.notification['delete-notification-fail'],
        error,
      );
    }
  }
}
