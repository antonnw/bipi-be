import {
  IsBoolean,
  IsNotEmpty,
  IsString,
  IsArray,
  IsOptional,
} from 'class-validator';

export class UpdateArticleDto {
  @IsString()
  @IsNotEmpty()
  countryId: string;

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

  @IsOptional()
  @IsString()
  imageFileName: string;

  @IsOptional()
  @IsString()
  image: any;

  @IsBoolean()
  @IsNotEmpty()
  isPublished: boolean;
}
