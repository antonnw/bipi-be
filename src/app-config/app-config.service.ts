import { Injectable, HttpStatus, Inject } from '@nestjs/common';

// import { PrismaService } from '../prisma/prisma.service';
import { serviceData, errorHandler } from 'src/common/utils';
import * as messages from 'src/common/messages.json';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class AppConfigService {
  constructor(
    // private prisma: PrismaService,
    @Inject('bipi') private readonly bipi: PrismaClient,
    @Inject('bipi_log') private readonly bipiLog: PrismaClient,
  ) {}

  async findAll(query) {
    try {
      const configs: any = await this.bipi.config.findMany({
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
        messages.eng.appConfig['get-configs-success'],
        HttpStatus.OK,
        configs,
      );
    } catch (error) {
      return errorHandler(messages.eng.appConfig['get-configs-fail'], error);
    }
  }
}
