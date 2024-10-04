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
  UseInterceptors,
  UploadedFile,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { Request, Response, Express } from 'express';
import { User } from '@prisma/client';

import { GetUser } from 'src/common/decorators';
import { JwtGuard } from 'src/common/guards';
import { LocalFilesInterceptor } from 'src/common/interceptors';
import { AssetsDirEnum } from 'src/common/enum';
import { UsersService } from './users.service';
import { LoggerService } from 'src/logger/logger.service';
import {
  FollowUserDTO,
  UpdateProfileDto,
  UpdateUserPasswordDto,
  UpdateUserSettingDto,
} from './dto';

import { ActivityLog, ActivityDetail } from 'src/common/enum/activity-log.enum';
import { HideWord } from 'src/common/utils';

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
  @Post('follow')
  async followUser(
    @GetUser() user: User,
    @Body() dto: FollowUserDTO,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.usersService.followUser(user, dto);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Users',
      'follow',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Post('unfollow')
  async unfollowUser(
    @GetUser() user: User,
    @Body() dto: FollowUserDTO,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.usersService.unfollowUser(user, dto);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Users',
      'unfollow',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Get('account/articles')
  async accountArticles(
    @Req() request: Request,
    @Res() response: Response,
    @GetUser() user: User,
  ) {
    const serviceData = await this.usersService.accountArticles(user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Users',
      'accountArticles',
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

    if (serviceData.res.code === HttpStatus.OK) {
      await this.loggerService.logActivity(
        ActivityLog.UPDATE_PROFILE,
        user.id,
        ActivityLog.UPDATE_PROFILE,
        user.id,
        '',
        `${ActivityDetail.UPDATE_PROFILE}.`,
      );
    }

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

    if (serviceData.res.code === HttpStatus.OK) {
      await this.loggerService.logActivity(
        ActivityLog.UPDATE_PROFILE_SETTING,
        user.id,
        ActivityLog.UPDATE_PROFILE_SETTING,
        user.id,
        '',
        `${ActivityDetail.UPDATE_PROFILE_SETTING} { Recommended Reading: ${
          dto.recommendedReading ? '✅' : '❌'
        }, New Post From Bipi Staff: ${
          dto.newPostFromBipiStaff ? '✅' : '❌'
        }, Allow Email Notification: ${
          dto.allowEmailNotification ? '✅' : '❌'
        } }.`,
      );
    }

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch('settings/password')
  async updatePassword(
    @GetUser() user: User,
    @Body() dto: UpdateUserPasswordDto,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.usersService.updatePassword(dto, user);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Users',
      'updatePassword',
      serviceData['errorNotes'],
      user,
    );

    if (serviceData.res.code === HttpStatus.OK) {
      await this.loggerService.logActivity(
        ActivityLog.UPDATE_PASSWORD,
        user.id,
        ActivityLog.UPDATE_PASSWORD,
        user.id,
        '',
        `${ActivityDetail.UPDATE_PASSWORD} ${HideWord(dto.newPassword)}.`,
      );
    }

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

  @UseGuards(JwtGuard)
  @Get('activity/logs/:activity')
  async activityLogs(
    @GetUser() user: User,
    @Req() request: Request,
    @Res() response: Response,
    @Param('activity') activity: string,
  ) {
    let paramsActivity = activity;

    if (paramsActivity.includes('_')) {
      paramsActivity = paramsActivity.replace('_', ' ');
    }

    const serviceData = await this.usersService.activityLogs(
      user,
      paramsActivity,
    );
    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Users',
      'activityLogs',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
