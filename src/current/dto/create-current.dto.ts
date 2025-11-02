import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class CreateCurrentDto {
    @IsString()
    @IsNotEmpty()
    companyName: string;

    @IsString()
    @IsNotEmpty()
    address: string;

    @IsNumber()
    @IsNotEmpty()
    phoneNumber: number;

    @IsNumber()
    @IsNotEmpty()
    taxNumber: number;

    @IsString()
    @IsNotEmpty()
    category: string; 

    @IsString()
    @IsOptional()
    status: string;


}
