import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { User } from '@prisma/client';
import * as fs from 'fs';

import { PrismaService } from 'src/prisma/prisma.service';
import { getUtcDateTime } from 'src/common/utils/get-utc-datetime';

@Injectable()
export class LoggerService {
  constructor(private prisma: PrismaService, private config: ConfigService) {}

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

    await this.prisma.user.upsert({
      where: { id: publicUserUuid },
      update: {},
      create: {
        id: publicUserUuid,
        email: 'default_public@mail.com',
        username: 'default_public',
        password: 'super-secret',
      },
    });

    await this.prisma.apiLog.create({
      data: {
        activity,
        service,
        module,
        ip: request?.ip ?? '',
        endpoint: request.headers.host + request.url,
        headerRequest: JSON.stringify(request.headers),
        requestPayload: JSON.stringify(request.body),
        responsePayload: JSON.stringify(response),
        notes: JSON.stringify(error),
        createdAt: getUtcDateTime(),
        createdBy: user ? user.id : publicUserUuid,
        user: {
          connect: { id: user ? user.id : publicUserUuid },
        },
      },
    });
  }

  logToTextFile = (e: any) => {
    const error = {
      '[ErrorDate]': getUtcDateTime(),
      '[ExceptionType]': e.name,
      '[ErrorMesage]': e.message,
      '[StackTrace]': JSON.stringify(e.stack),
    };

    fs.appendFile('logs.txt', JSON.stringify(error) + '\r\n', function (err) {
      if (err) throw err;
    });
  };
}
