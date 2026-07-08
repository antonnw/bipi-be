import {
  Body,
  Controller,
  Get,
  Patch,
  UseGuards,
  Query,
  Param,
  UseInterceptors,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { User } from '@prisma/client';

import { GetUser } from 'src/common/decorators';
import { JwtGuard } from 'src/common/guards';
import { AuditLogInterceptor } from 'src/common/interceptors';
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
@UseInterceptors(AuditLogInterceptor)
export class UsersController {
  constructor(
    private usersService: UsersService,
    private loggerService: LoggerService,
  ) {}

  @Get()
  async findAll(@Query() query) {
    return this.usersService.findAll(query);
  }

  @Get(':username')
  async profile(@Param('username') username: string) {
    return this.usersService.profile(username);
  }

  @UseGuards(JwtGuard)
  @Post('follow')
  async followUser(@GetUser() user: User, @Body() dto: FollowUserDTO) {
    return this.usersService.followUser(user, dto);
  }

  @UseGuards(JwtGuard)
  @Post('unfollow')
  async unfollowUser(@GetUser() user: User, @Body() dto: FollowUserDTO) {
    return this.usersService.unfollowUser(user, dto);
  }

  @UseGuards(JwtGuard)
  @Get('account/articles')
  async accountArticles(@GetUser() user: User) {
    return this.usersService.accountArticles(user);
  }

  @UseGuards(JwtGuard)
  @Get('setting/profile')
  async settingProfile(@GetUser() user: User) {
    return this.usersService.settingProfile(user);
  }

  @UseGuards(JwtGuard)
  @Patch('setting/profile')
  async updateSettingProfile(
    @GetUser() user: User,
    @Body() dto: UpdateProfileDto,
  ) {
    const serviceData = await this.usersService.updateSettingProfile(dto, user);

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

    return serviceData;
  }

  @UseGuards(JwtGuard)
  @Patch('settings')
  async updateSetting(
    @GetUser() user: User,
    @Body() dto: UpdateUserSettingDto,
  ) {
    const serviceData = await this.usersService.updateSetting(dto, user);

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

    return serviceData;
  }

  @UseGuards(JwtGuard)
  @Patch('settings/password')
  async updatePassword(
    @GetUser() user: User,
    @Body() dto: UpdateUserPasswordDto,
  ) {
    const serviceData = await this.usersService.updatePassword(dto, user);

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

    return serviceData;
  }

  @UseGuards(JwtGuard)
  @Get('statistic/articles')
  async articlesStatistic(@GetUser() user: User) {
    return this.usersService.articlesStatistic(user);
  }

  @UseGuards(JwtGuard)
  @Get('statistic/articles/:articleId')
  async articleStatistic(
    @GetUser() user: User,
    @Param('articleId') articleId: string,
  ) {
    return this.usersService.articleStatistic(articleId, user);
  }

  @UseGuards(JwtGuard)
  @Get('activity/logs/:activity')
  async activityLogs(
    @GetUser() user: User,
    @Param('activity') activity: string,
  ) {
    let paramsActivity = activity;

    if (paramsActivity.includes('_')) {
      paramsActivity = paramsActivity.replace('_', ' ');
    }

    return this.usersService.activityLogs(user, paramsActivity);
  }
}
