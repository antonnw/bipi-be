import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';

export class CreateBannerDto {
  @IsNotEmpty()
  image: any;

  @IsNotEmpty()
  @IsString()
  fileName: string;

  @IsBoolean()
  @IsNotEmpty()
  isPublished: boolean;
}
