import { Type } from "class-transformer";
import { IsDate, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class CreateBillDto {

    @IsString()
    @IsNotEmpty()
    billNo: string;

    @IsNotEmpty()
    @IsNumber()
    amount: number;

    @IsDate()
    @IsOptional()
    @Type(()=>Date)
    date?: Date;

    @IsString()
    @IsNotEmpty()
    type: string;

}
