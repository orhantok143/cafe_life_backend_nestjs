import { IsNumber, IsOptional, IsString } from "class-validator";

export class CreateReviewDto {
    @IsNumber()
    @IsOptional()
    rating:number

    @IsString()
    @IsOptional()
    comment:string

    @IsString()
    userId:string

    @IsString()
    menuitemId:string
}


