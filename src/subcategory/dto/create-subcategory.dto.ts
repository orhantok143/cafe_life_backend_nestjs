import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateSubcategoryDto {
    @IsString()
    @IsNotEmpty()
    title: string;
}
