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
  @IsOptional()
  countryId: string;

  @IsString()
  @IsOptional()
  cityId: string;

  @IsString()
  @IsOptional()
  category: string;

  @IsArray()
  tags: string[];

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsBoolean()
  @IsNotEmpty()
  isSubArticle: boolean;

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
  image: {
    filename: string;
    base64: string;
    imageCaption: string;
    isCover?: boolean;
  };

  @IsObject()
  @IsOptional()
  // @IsNotEmptyObject()
  // @IsNotEmpty()
  imageThumbnail: {
    filename: string;
    base64: string;
    imageCaption: string;
    isCover?: boolean;
  };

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
    id: string;
    description: string;
  }[];

  @IsArray()
  @IsOptional()
  gallery: {
    filename: string;
    base64: string;
    imageCaption: string;
    isCover?: boolean;
  }[];

  @IsString()
  @IsOptional()
  SEOKeyword: string;

  @IsString()
  @IsOptional()
  SEODescription: string;

  @IsBoolean()
  @IsOptional()
  isCover?: boolean;
}
