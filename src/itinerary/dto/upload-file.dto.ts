import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UploadFileDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  type: string;

  @IsNotEmpty()
  @IsString()
  itineraryId: string;

  @IsOptional()
  @IsString()
  base64Image: string;
}
