import { IsBoolean, IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CommentArticleDto {
  @IsString()
  @IsNotEmpty()
  comment: string;

  @IsBoolean()
  @IsNotEmpty()
  isSubComment: boolean;

  @IsString()
  @IsOptional()
  mainCommentId: string;

  @IsString()
  @IsOptional()
  replyTo: string;
}
