import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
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
import { BannerPromotionsService } from './banner-promotions.service';
import { CreateBannerDto } from './dto';
import { LoggerService } from 'src/logger/logger.service';

@Controller('banner-promotions')
export class BannerPromotionsController {
  constructor(
    private bannerPromotionsService: BannerPromotionsService,
    private loggerService: LoggerService,
  ) {}

  @UseGuards(JwtGuard)
  @Post()
  async create(
    @GetUser() user: User,
    @Body() dto: CreateBannerDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.bannerPromotionsService.create(dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'BannerPromotion',
      'create',
      serviceData.res['error'] ?? null,
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get()
  async findAll(@Req() request: Request, @Res() response: Response) {
    const serviceData = await this.bannerPromotionsService.findAll();

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'BannerPromotion',
      'findAll',
      serviceData.res['error'] ?? null,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch('/:id')
  async update(
    @GetUser() user: User,
    @Body() dto: CreateBannerDto,
    @Req() request: Request,
    @Res() response: Response,
    @Param() params: { id: string },
  ) {
    const serviceData = await this.bannerPromotionsService.update(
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
      serviceData.res['error'] ?? null,
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Delete('/:id')
  async remove(
    @GetUser() user: User,
    @Req() request: Request,
    @Res() response: Response,
    @Param() params: { id: string },
  ) {
    const serviceData = await this.bannerPromotionsService.remove(
      params.id,
      user,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'BannerPromotion',
      'delete',
      serviceData.res['error'] ?? null,
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
