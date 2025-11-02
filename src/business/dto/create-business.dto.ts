import {
  IsNotEmpty,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { LocationDto } from '../entities/location.interface';

class WorkingHourDto {
  @IsString()
  open: string;

  @IsString()
  close: string;
}


class WorkingHoursDto {
  @ValidateNested()
  @Type(() => WorkingHourDto)
  monday: WorkingHourDto;

  @ValidateNested()
  @Type(() => WorkingHourDto)
  tuesday: WorkingHourDto;

  @ValidateNested()
  @Type(() => WorkingHourDto)
  wednesday: WorkingHourDto;

  @ValidateNested()
  @Type(() => WorkingHourDto)
  thursday: WorkingHourDto;

  @ValidateNested()
  @Type(() => WorkingHourDto)
  friday: WorkingHourDto;

  @ValidateNested()
  @Type(() => WorkingHourDto)
  saturday: WorkingHourDto;

  @ValidateNested()
  @Type(() => WorkingHourDto)
  sunday: WorkingHourDto;
}

export class CreateBusinessDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  providen: string;

  @ValidateNested()
  @Type(() => LocationDto)
  location: LocationDto;

  @ValidateNested()
  @Type(() => WorkingHoursDto)
  workingHours: WorkingHoursDto;
}
