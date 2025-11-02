import { IsOptional, IsString } from 'class-validator';

export class UpdateTableDto {
  @IsString()
  @IsOptional()
  label: string;
}
