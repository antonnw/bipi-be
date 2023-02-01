import { IsOptional, IsString } from 'class-validator';

export class ReadArticleDto {
  @IsString()
  @IsOptional()
  userId: string;
}
