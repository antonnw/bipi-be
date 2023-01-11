import { OmitType } from '@nestjs/swagger';
import {
  IsObject,
  IsOptional,
  IsArray,
  IsBoolean,
  IsString,
  IsNotEmpty,
} from 'class-validator';

import { CreateArticleDto } from './create-article.dto';

export class UpdateArticleDto extends OmitType(CreateArticleDto, [
  'image',
  'gallery',
  'subArticles',
  'hasMap',
  'placeName',
  'placeAddress',
  'placeLatitude',
  'placeLongitude',
] as const) {
  @IsString()
  @IsNotEmpty()
  description: string;

  @IsObject()
  @IsOptional()
  image?: { filename: string; base64: string; imageCaption: string };

  @IsArray()
  @IsOptional()
  gallery: { filename: string; base64: string; imageCaption: string }[];

  @IsBoolean()
  @IsOptional()
  hasMap: boolean;

  @IsString()
  @IsOptional()
  placeName: string;

  @IsString()
  @IsOptional()
  placeAddress: string;

  @IsString()
  @IsOptional()
  placeLatitude: string;

  @IsString()
  @IsOptional()
  placeLongitude: string;
}
