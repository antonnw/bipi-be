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
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { User } from '@prisma/client';

import { GetUser } from 'src/common/decorators';
import { JwtGuard } from 'src/common/guards';
import { LoggerService } from 'src/logger/logger.service';
import { ArticleCommentsService } from './article-comments.service';
import { CommentArticleDto } from './dto';
import { ActivityLog } from 'src/common/enum/activity-log.enum';

@Controller()
export class ArticleCommentsController {
  constructor(
    private readonly articleCommentsService: ArticleCommentsService,
    private loggerService: LoggerService,
  ) {}

  @Get('articles/:articleId/comments')
  async getCommentsArticle(
    @Param('articleId') articleId: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.articleCommentsService.getCommentsArticle(
      articleId,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'Get comments',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Post('articles/:articleId/comments')
  async commentArticle(
    @GetUser() user: User,
    @Param('articleId') articleId: string,
    @Req() request: Request,
    @Body() dto: CommentArticleDto,
    @Res() response: Response,
  ) {
    const serviceData = await this.articleCommentsService.commentArticle(
      articleId,
      user,
      dto,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'comment',
      serviceData['errorNotes'],
      user,
    );

    if (serviceData.res.code === HttpStatus.OK) {
      if (serviceData?.res['data']?.comment?.articleId) {
        await this.loggerService.logActivity(
          ActivityLog.COMMENT,
          user.id,
          ActivityLog.COMMENT,
          dto.isSubComment ? dto.replyTo : '',
          serviceData.res['data'].comment.articleId,
          dto.comment,
          '',
        );
      }
    }

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Patch('article/comments/:commentId')
  async updateComment(
    @GetUser() user: User,
    @Param('commentId') commentId: string,
    @Req() request: Request,
    @Body() dto: CommentArticleDto,
    @Res() response: Response,
  ) {
    const serviceData = await this.articleCommentsService.updateComment(
      commentId,
      dto,
      user,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'update comment',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Delete('article/comments/:commentId')
  async deleteComment(
    @GetUser() user: User,
    @Param('commentId') commentId: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.articleCommentsService.deleteComment(
      commentId,
      user,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'delete comment',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @UseGuards(JwtGuard)
  @Post('article/comments/:commentId/like')
  async likeComment(
    @GetUser() user: User,
    @Param('commentId') commentId: string,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    const serviceData = await this.articleCommentsService.likeComment(
      commentId,
      user,
    );

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Article',
      'like comment',
      serviceData['errorNotes'],
      user,
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
