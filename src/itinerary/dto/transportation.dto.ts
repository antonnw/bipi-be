import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class TransportationDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  departTerminal: string;

  @IsString()
  @IsNotEmpty()
  departGate: string;

  @IsString()
  @IsNotEmpty()
  arriveTerminal: string;

  @IsString()
  @IsNotEmpty()
  arriveGate: string;

  @IsString()
  @IsNotEmpty()
  seat: string;

  @IsString()
  notes: string;

  @IsOptional()
  @IsString()
  travelAgencyName: string;

  @IsOptional()
  @IsString()
  travelAgencyPhone: string;

  @IsOptional()
  @IsString()
  travelAgencyEmail: string;

  @IsOptional()
  @IsString()
  travelAgencyContactName: string;

  @IsOptional()
  @IsString()
  travelAgencyConfirmationCode: string;

  @IsOptional()
  @IsString()
  travelAgencyUrl: string;
}
