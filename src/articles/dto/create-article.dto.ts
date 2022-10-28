import {
  IsBoolean,
  IsNotEmpty,
  IsString,
  IsArray,
  IsObject,
  IsNotEmptyObject,
} from 'class-validator';

export class CreateArticleDto {
  @IsObject()
  @IsNotEmptyObject()
  @IsNotEmpty()
  country: { id: string; name: string };

  @IsArray()
  tags: [{ id: string; name: string }];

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
