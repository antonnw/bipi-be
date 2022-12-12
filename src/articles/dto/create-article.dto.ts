import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsString,
  IsArray,
  IsObject,
  IsNotEmptyObject,
  IsUUID,
  IsOptional,
  IsLongitude,
  IsLatitude,
  IsInt,
} from 'class-validator';

export class CreateArticleDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description:
      'Article country, this field is required. If the country is not available in the list, then it will create new country data.',
    example: 'Indonesia',
    type: String,
  })
  country: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description:
      'Article city, this field is required. If the city is not available in the list, then it will create new city data.',
    example: 'Surabaya',
    type: String,
  })
  city: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  category: string;

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty()
  isSubArticle: boolean;

  @IsUUID()
  @IsOptional()
  @ApiProperty()
  mainArticleId: string;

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

  @IsObject()
  @IsNotEmptyObject()
  @IsNotEmpty()
  image: { filename: string; base64: string; imageCaption: string };

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty({
    default: false,
  })
  hasMap: boolean;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  placeName: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  placeAddress: string;

  @IsLatitude()
  @IsOptional()
  @ApiPropertyOptional()
  placeLatitude: string;

  @IsString()
  @IsOptional()
  @IsLongitude()
  @ApiPropertyOptional()
  placeLongitude: string;

  @IsInt()
  @IsNotEmpty()
  publishStatus: number;

  @IsArray()
  @IsOptional()
  subArticles: [];

  @IsArray()
  @IsOptional()
  gallery: { filename: string; base64: string; imageCaption: string }[];
}
