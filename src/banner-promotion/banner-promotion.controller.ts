import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Delete,
  UseGuards,
  Req,
  Res,
  Param,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { User } from '@prisma/client';

import { GetUser } from 'src/common/decorators';
import { JwtGuard } from 'src/common/guards';
import { BannerPromotionService } from './banner-promotion.service';
import { CreateBannerDto } from './dto';
import { LoggerService } from 'src/logger/logger.service';

@Controller('banner-promotion')
export class BannerPromotionController {
  constructor(
    private bannerPromotionService: BannerPromotionService,
    private loggerService: LoggerService,
  ) {}

  @Get()
  async index(@Req() request: Request, @Res() response: Response) {
    const serviceData = await this.bannerPromotionService.index();

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'BannerPromotion',
      'create',
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Post()
  async create(
    @GetUser() user: User,
    @Body() dto: CreateBannerDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.bannerPromotionService.create(dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'BannerPromotion',
      'create',
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Put('/:id')
  async update(
    @GetUser() user: User,
    @Body() dto: CreateBannerDto,
    @Req() request: Request,
    @Res() response: Response,
    @Param() params: { id: string },
  ) {
    const serviceData = await this.bannerPromotionService.update(
      params.id,
      dto,
      user,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'BannerPromotion',
      'update',
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Delete('/:id')
  async delete(
    @GetUser() user: User,
    @Req() request: Request,
    @Res() response: Response,
    @Param() params: { id: string },
  ) {
    const serviceData = await this.bannerPromotionService.delete(
      params.id,
      user,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'BannerPromotion',
      'delete',
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
