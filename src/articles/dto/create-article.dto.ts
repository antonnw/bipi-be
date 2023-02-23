import {
  IsBoolean,
  IsNotEmpty,
  IsString,
  IsArray,
  IsObject,
  IsNotEmptyObject,
  IsOptional,
  IsInt,
} from 'class-validator';

export class CreateArticleDto {
  @IsString()
  @IsNotEmpty()
  countryId: string;

  @IsString()
  @IsNotEmpty()
  provinceId: string;

  @IsString()
  @IsNotEmpty()
  cityId: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsArray()
  tags: string[];

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  @IsOptional()
  description: string;

  @IsObject()
  @IsNotEmptyObject()
  @IsNotEmpty()
  image: { filename: string; base64: string; imageCaption: string };

  @IsBoolean()
  @IsNotEmpty()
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

  @IsInt()
  @IsNotEmpty()
  publishStatus: number;

  @IsArray()
  @IsOptional()
  subArticles: {
    title: string;
    slug: string;
    description: string;
    image: { filename: string; base64: string; imageCaption: string };
  }[];

  @IsArray()
  @IsOptional()
  gallery: { filename: string; base64: string; imageCaption: string }[];
}
