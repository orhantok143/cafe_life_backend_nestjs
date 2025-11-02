import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateMenuItemDto {
  @IsString()
  @IsOptional()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  price: number;

  @IsNumber()
  @IsOptional()
  discountPrice: number;

  @IsString()
  @IsOptional()
  discountType: string;

  @IsString()
  @IsOptional()
  reviews: string;

  @IsNumber()
  @IsOptional()
  averageRating: number;

  @IsString()
  @IsOptional()
  category: string;

  @IsString()
  @IsOptional()
  subCategory: string;

  @IsString()
  @IsOptional()
  image: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsArray()
  @IsOptional()
  productId: string[];
}
