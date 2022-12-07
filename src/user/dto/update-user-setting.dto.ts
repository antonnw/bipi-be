import { IsBoolean, IsNotEmpty } from 'class-validator';

export class UpdateUserSettingDto {
  @IsBoolean()
  @IsNotEmpty()
  recommendedReading: boolean;

  @IsBoolean()
  @IsNotEmpty()
  newPostFromBipiStaff: boolean;

  @IsBoolean()
  @IsNotEmpty()
  allowEmailNotification: boolean;
}
