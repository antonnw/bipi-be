import { Controller, Get, Req, Res, Query } from '@nestjs/common';
import { Request, Response } from 'express';

import { AppConfigService } from './app-config.service';
import { LoggerService } from 'src/logger/logger.service';

@Controller('configs')
export class AppConfigController {
  constructor(
    private appConfigService: AppConfigService,
    private loggerService: LoggerService,
  ) {}

  @Get()
  async findAll(
    @Req() request: Request,
    @Query() query,
    @Res() response: Response,
  ) {
    const serviceData = await this.appConfigService.findAll(query);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'AppConfig',
      'findAll',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
