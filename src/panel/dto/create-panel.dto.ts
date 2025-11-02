import { IsEnum, IsNotEmpty } from "class-validator";
import { Platform } from "../entities/platform.enum";

export class CreatePanelDto {
    @IsEnum(Platform)
    @IsNotEmpty()
    label:Platform
}
