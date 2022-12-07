import { OmitType } from '@nestjs/swagger';
import { IsObject, IsOptional } from 'class-validator';

import { CreateArticleDto } from './create-article.dto';

export class UpdateArticleDto extends OmitType(CreateArticleDto, [
  'image',
] as const) {
  @IsObject()
  @IsOptional()
  image?: { filename: string; base64: string };
}
