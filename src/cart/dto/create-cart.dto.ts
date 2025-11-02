import { IsNumber, IsString } from "class-validator";

export class CreateCartDto {

    @IsString()
    menuitemId:string

    @IsNumber()
    quantity:number

    @IsString()
    status:string

    @IsString()
    userId:string
}
