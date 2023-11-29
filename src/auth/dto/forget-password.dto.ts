import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class ResetPassword {
  @IsString()
  newPassword: string;

  @IsString()
  confirmNewPassword: string;
}
