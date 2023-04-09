import { Injectable, HttpStatus } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { serviceData, errorHandler } from 'src/common/utils';
import * as messages from 'src/common/messages.json';

@Injectable()
export class AppConfigService {
  constructor(private prisma: PrismaService) {}

  async findAll(query) {
    try {
      const configs: any = await this.prisma.config.findMany({
        where: {
          isDeleted: false,
          ...(query.name ? { name: query.name } : {}),
        },
        skip: parseInt(query.page)
          ? (parseInt(query.page) - 1) * parseInt(query.limit)
          : 0,
        take: parseInt(query.limit),
      });

      return serviceData(
        messages.eng.notification['get-configs-success'],
        HttpStatus.OK,
        configs,
      );
    } catch (error) {
      return errorHandler(messages.eng.notification['get-configs-fail'], error);
    }
  }
}
