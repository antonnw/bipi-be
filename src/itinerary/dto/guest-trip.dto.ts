import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class GuestTripDto {
  @IsNotEmpty()
  @IsString()
  guest_name: string;

  @IsNotEmpty()
  @IsString()
  guest_title: string;

  @IsNotEmpty()
  @IsString()
  guest_email: string;

  @IsNotEmpty()
  @IsString()
  guest_phone: string;

  @IsNotEmpty()
  @IsString()
  guest_id_type: string;

  @IsNotEmpty()
  @IsString()
  guest_id_number: string;

  @IsNotEmpty()
  @IsDateString()
  guest_birthdate: Date;

  @IsOptional()
  @IsString()
  guest_code: string;
}
