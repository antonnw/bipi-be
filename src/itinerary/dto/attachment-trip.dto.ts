import { IsNotEmpty, IsString } from 'class-validator';

export class AttachmentTripDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  url: string;
}
