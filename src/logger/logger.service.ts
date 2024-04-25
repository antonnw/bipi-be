import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient, User } from '@prisma/client';

// import { PrismaService } from 'src/prisma/prisma.service';

import { getUtcDateTime } from 'src/common/utils/get-utc-datetime';
import { ActivityLog } from 'src/common/enum/activity-log.enum';

@Injectable()
export class LoggerService {
  constructor(
    // private prisma: PrismaService,
    private config: ConfigService,
    @Inject('bipi') private readonly bipi: PrismaClient,
    @Inject('bipi_log') private readonly bipiLog: PrismaClient,
  ) {}

  async logToDatabase(
    request: any,
    response: any,
    activity: string,
    module: string,
    service: string,
    error?: string,
    user?: User,
  ) {
    const publicUserUuid: string =
      this.config.getOrThrow('PUBLIC_USER_UUID') || '0';

    await this.bipi.user.upsert({
      where: { id: publicUserUuid },
      update: {},
      create: {
        id: publicUserUuid,
        email: 'default_public@mail.com',
        username: 'default_public',
        password: 'super-secret',
      },
    });

    const requestPayload = JSON.stringify(request.body).substring(0, 999999);
    const responsePayload = JSON.stringify(response).substring(0, 999999);

    // await this.prisma.apiLog.create({
    //   data: {
    //     activity,
    //     service,
    //     module,
    //     ip: request?.ip ?? '',
    //     endpoint: request.headers.host + request.url,
    //     headerRequest: JSON.stringify(request.headers),
    //     requestPayload,
    //     responsePayload,
    //     notes: JSON.stringify(error),
    //     createdAt: getUtcDateTime(),
    //     createdBy: user ? user.id : publicUserUuid,
    //     user: {
    //       connect: { id: user ? user.id : publicUserUuid },
    //     },
    //   },
    // });

    await this.bipiLog.apiLog.create({
      data: {
        activity,
        service,
        module,
        ip: request?.ip ?? '',
        endpoint: request.headers.host + request.url,
        headerRequest: JSON.stringify(request.headers),
        requestPayload,
        responsePayload,
        notes: JSON.stringify(error),
        createdAt: getUtcDateTime(),
        createdBy: user ? user.id : publicUserUuid,
        userId: user ? user.id : publicUserUuid,
      },
    });
  }

  async logActivity(
    type: string,
    userId: string,
    activity: string,
    userTarget?: string,
    target?: string,
    detailActivity?: string,
    keyword?: string,
  ) {
    let checkLog: any;

    if (type === ActivityLog.LIKED || type === ActivityLog.SAVED) {
      checkLog = await this.bipiLog.activityLog.findFirst({
        where: { userId, targetId: target, activity: type },
      });
    }

    if (checkLog) {
      await this.bipiLog.activityLog.update({
        where: { id: checkLog?.id },
        data: {
          updatedAt: getUtcDateTime(),
          updatedBy: userId,
          ...(activity === ActivityLog.LIKED && { isDeleted: false }),
          ...(activity === ActivityLog.UNLIKED && { isDeleted: true }),
          ...(activity === ActivityLog.SAVED && { isDeleted: false }),
          ...(activity === ActivityLog.UNSAVED && { isDeleted: true }),
        },
      });
    } else {
      // await this.bipiLog.activityLog.create({
      //   data: {
      //     userFrom: {
      //       connect: { id: userId },
      //     },
      //     userTo: { connect: { id: userTarget !== '' ? userTarget : userId } },
      //     targetId: target,
      //     activity: activity,
      //     detailActivity,
      //     keyword,
      //     createdAt: getUtcDateTime(),
      //     createdBy: userId,
      //   },
      // });
      await this.bipiLog.activityLog.create({
        data: {
          userId: userId,
          userIdTarget: userTarget !== '' ? userTarget : userId,
          targetId: target,
          activity: activity,
          detailActivity,
          keyword,
          createdAt: getUtcDateTime(),
          createdBy: userId,
        },
      });
    }
  }
}
