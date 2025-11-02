import { IsInt, isNumber, IsNumber, IsOptional, IsString } from "class-validator";

export class CreateTableDto {
  @IsString()
  region: string;

  @IsString()
  prefix: string;

  @IsInt()
  quantity: number;

  @IsString()
  @IsOptional()
  orders:string[]

}

