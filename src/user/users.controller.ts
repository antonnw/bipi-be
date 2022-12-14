import {
  Body,
  Controller,
  Get,
  Patch,
  UseGuards,
  Req,
  Res,
  Query,
  Param,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { User } from '@prisma/client';

import { GetUser } from 'src/common/decorators';
import { JwtGuard } from 'src/common/guards';
import { UsersService } from './users.service';
import { UpdateProfileDto, UpdateUserSettingDto } from './dto';
import { LoggerService } from 'src/logger/logger.service';

@Controller('users')
export class UsersController {
  constructor(
    private usersService: UsersService,
    private loggerService: LoggerService,
  ) {}

  @Get()
  async findAll(
    @Req() request: Request,
    @Query() query,
    @Res() response: Response,
  ) {
    const serviceData = await this.usersService.findAll(query);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Users',
      'findAll',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get(':username')
  async profile(
    @Req() request: Request,
    @Res() response: Response,
    @Param('username') username: string,
  ) {
    const serviceData = await this.usersService.profile(username);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Users',
      'profile',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Get('setting/profile')
  async settingProfile(
    @GetUser() user: User,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.usersService.settingProfile(user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Users',
      'settingProfile',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch('setting/profile')
  async updateSettingProfile(
    @GetUser() user: User,
    @Body() dto: UpdateProfileDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.usersService.updateSettingProfile(dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Users',
      'updateSettingProfile',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Get('settings')
  async setting(
    @GetUser() user: User,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.usersService.setting(user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Users',
      'setting',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch('settings')
  async updateSetting(
    @GetUser() user: User,
    @Body() dto: UpdateUserSettingDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.usersService.updateSetting(dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Users',
      'updateSetting',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Get('statistic/articles')
  async articlesStatistic(
    @GetUser() user: User,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.usersService.articlesStatistic(user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Users',
      'articlesStatistic',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Get('statistic/articles/:articleId')
  async articleStatistic(
    @GetUser() user: User,
    @Req() request: Request,
    @Param('articleId') articleId: string,
    @Res() response: Response,
  ) {
    const serviceData = await this.usersService.articleStatistic(
      articleId,
      user,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Users',
      'articlesStatistic',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
