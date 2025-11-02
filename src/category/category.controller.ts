import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Put,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from 'src/user/entities/role.enum';
import { StaffRole } from 'src/common/filters/data/staff.entity.roleData';

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Roles(Role.Admin, StaffRole.CASHIER, Role.SuperAdmin)
  @Post('/business/:businessId')
  create(
    @Body() createCategoryDto: CreateCategoryDto,
    @Param('businessId') businessId: string,
  ) {
    return this.categoryService.createCategory(createCategoryDto, businessId);
  }

  @Roles(Role.Admin, StaffRole.CASHIER, Role.SuperAdmin)
  @Get()
  findAll() {
    return this.categoryService.findAllCategory();
  }

  @Roles(Role.Admin, StaffRole.CASHIER, Role.SuperAdmin)
  @Get('business/:categoryId')
  findOne(@Param('categoryId') categoryId: string) {
    return this.categoryService.findOneCategory(categoryId);
  }

  @Roles(Role.Admin, StaffRole.CASHIER, Role.SuperAdmin)
  @Put('business/:businessId/:categoryId')
  update(
    @Param() param: { businessId: string; categoryId: string },
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoryService.updateCategory(param, updateCategoryDto);
  }

  @Roles(Role.Admin, StaffRole.CASHIER, Role.SuperAdmin)
  @Delete('business/:businessId/:categoryId')
  remove(
    @Param() param: { businessId: string; categoryId: string },
  ) {
    return this.categoryService.removeCategory(param);
  }
}
