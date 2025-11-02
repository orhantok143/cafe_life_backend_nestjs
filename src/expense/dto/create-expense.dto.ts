import { Type } from "class-transformer";
import { IsDate, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
export class CreateExpenseDto {
    @IsNumber()
    @IsNotEmpty()
    amount: number;

    @IsString()
    @IsNotEmpty()
    description: string;

    @IsDate()
    @IsNotEmpty()
    @Type(() => Date) // 👈 bu çok önemli
    date: Date;

    @IsString()
    @IsNotEmpty()
    category: string;

    // @IsString()
    // @IsOptional()
    // user:string

    // @IsString()
    // @IsOptional()
    // staff:string

    @IsString()
    @IsOptional()
    person:string

}
