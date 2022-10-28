import {
  IsBoolean,
  IsNotEmpty,
  IsObject,
  IsNotEmptyObject,
} from 'class-validator';

export class CreateBannerDto {
  @IsObject()
  @IsNotEmpty()
  @IsNotEmptyObject()
  image: { filename: string; base64: string };

  @IsBoolean()
  @IsNotEmpty()
  isPublished: boolean;
}
