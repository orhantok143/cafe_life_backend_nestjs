import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { StaffRole } from 'src/common/filters/data/staff.entity.roleData';

export class CreateStaffDto {
  @IsString()
  @IsNotEmpty()
  username: string;

  @IsString()
  @IsOptional()
  password?: string;

  @IsNumber()
  @Min(0)
  salary: number;

  @IsNumber()
  @IsOptional()
  advance:number

  @IsEnum(StaffRole)
  role: StaffRole;

  @IsString()
  @IsNotEmpty()
  department: string;

  @IsString()
  @IsNotEmpty()
  date: string;

}
