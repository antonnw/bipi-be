import { IsBoolean, IsNotEmpty, IsString, IsArray } from 'class-validator';

export class CreateArticleDto {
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

  @IsString()
  @IsNotEmpty()
  imageFileName: string;

  @IsNotEmpty()
  image: any;

  @IsBoolean()
  @IsNotEmpty()
  isPublished: boolean;
}
