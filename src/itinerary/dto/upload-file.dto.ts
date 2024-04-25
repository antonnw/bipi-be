import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class UploadFileDto {
  @IsNotEmpty()
  @IsString()
  @Length(0, 255)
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
