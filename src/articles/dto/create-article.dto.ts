import {
  IsBoolean,
  IsNotEmpty,
  IsString,
  IsArray,
  IsObject,
  IsNotEmptyObject,
} from 'class-validator';

export class CreateArticleDto {
  @IsString()
  @IsNotEmpty()
  country: string;

  @IsArray()
  tags: [string];

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  descPreview: string;

  @IsObject()
  @IsNotEmptyObject()
  @IsNotEmpty()
  image: { filename: string; base64: string };

  @IsBoolean()
  @IsNotEmpty()
  isPublished: boolean;
}
